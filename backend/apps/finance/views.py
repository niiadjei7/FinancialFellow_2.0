from django.shortcuts import render
from django.shortcuts import render, redirect, get_object_or_404
from django.template.loader import render_to_string
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.views.decorators.cache import never_cache
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods, require_POST
from django.http import JsonResponse
from .models import Budget, Expense, PeriodOverview, Transaction, TransactionPeriod
from .forms import BudgetForm, ExpenseForm, RegisterForm
from datetime import date
from decimal import Decimal, InvalidOperation
import json


def register_view(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)

        if form.is_valid():
            user = form.save()
            ensure_bills_budget(user)
            login(request, user)
            return redirect("profile")
    else:
        form = RegisterForm()

    return render(request, "registration/register.html", {"form": form})

@csrf_exempt
@require_POST
def register_api(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    form = RegisterForm(
        {
            "username": data.get("username", ""),
            "first_name": data.get("first_name", ""),
            "email": data.get("email", ""),
            "password1": data.get("password1", ""),
            "password2": data.get("password2", ""),
        }
    )

    if not form.is_valid():
        return JsonResponse(
            {
                "error": "Registration failed.",
                "errors": form.errors,
            },
            status=400,
        )

    user = form.save()
    ensure_bills_budget(user)
    login(request, user)

    return JsonResponse(
    {
        "user": user_payload(user),
        "budgets": budgets_payload(user),
    },
    status=201,
)

def user_payload(user):
    return {
        "id": user.id,
        "username": user.username,
        "first_name": user.first_name,
        "email": user.email,
    }

def ensure_bills_budget(user):
    budget, _created = Budget.objects.get_or_create(
        user=user,
        is_bills_budget=True,
        defaults={
            "name": "Bills",
            "amount": 0,
        },
    )

    if budget.name != "Bills":
        budget.name = "Bills"
        budget.save(update_fields=["name"])

    return budget

@csrf_exempt
@require_POST
def login_api(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON."},
            status=400,
        )

    username = data.get("username", "")
    password = data.get("password", "")

    user = authenticate(
        request,
        username=username,
        password=password,
    )

    if user is None:
        return JsonResponse(
            {"error": "Invalid username or password."},
            status=400,
        )

    login(request, user)
    ensure_bills_budget(user)

    return JsonResponse(
        {
            "user": user_payload(user),
            "budgets": budgets_payload(user)
        }
    )

def welcome_screen(request):
    return render(request, 'util/welcome_screen.html')

@never_cache
@login_required
def profile(request):
    return render(request, 'util/profile.html', {'user': request.user})

def budget_payload(budget):
    spent = budget.total_expenses()
    planned = budget.planned_expenses()

    return {
        "id": budget.id,
        "name": budget.name,
        "amount": float(budget.amount),
        "date_added": budget.date_added.isoformat() if budget.date_added else None,
        "is_bills_budget": budget.is_bills_budget,
        "spent": float(spent),
        "remaining": float(budget.amount - planned),
    }

def budgets_payload(user):
    ensure_bills_budget(user)
    budgets = Budget.objects.filter(user=user).order_by("-is_bills_budget", "date_added", "id")

    return [budget_payload(budget) for budget in budgets]

def parse_due_day(data):
    raw_due_day = data.get("due_day")

    if raw_due_day in ("", None):
        return None

    try:
        due_day = int(raw_due_day)
    except (TypeError, ValueError):
        return None

    if due_day < 1 or due_day > 31:
        return None

    return due_day

def expense_payload(expense):
    return {
        "id": expense.id,
        "name": expense.name,
        "amount": float(expense.amount),
        "budget_id": expense.budget_id,
        "due_date": expense.due_date.isoformat() if expense.due_date else "",
        "due_day": expense.due_day,
        "cleared": expense.cleared,
    }

def transaction_period_payload(period):
    if period is None:
        return None

    return {
        "id": period.id,
        "pay_date": period.pay_date.isoformat(),
        "frequency": period.frequency,
    }

def transaction_payload(transaction):
    return {
        "id": transaction.id,
        "name": transaction.name,
        "amount": float(transaction.amount),
        "date": transaction.date.isoformat(),
        "category": transaction.category,
        "date_added": transaction.date_added.isoformat() if transaction.date_added else None,
    }

def period_overview_payload(overview):
    if overview is None:
        return {
            "income": 0,
            "surprises": 0,
            "savings": 0,
        }

    return {
        "income": float(overview.income),
        "surprises": float(overview.surprises),
        "savings": float(overview.savings),
    }

def parse_decimal_field(data, field_name, errors):
    raw_value = data.get(field_name, 0)

    if raw_value in ("", None):
        return Decimal("0")

    try:
        return Decimal(str(raw_value))
    except (InvalidOperation, TypeError, ValueError):
        errors[field_name] = ["Enter a valid amount."]
        return Decimal("0")

def budget_detail_payload(budget):
    expenses = Expense.objects.filter(budget=budget)

    return {
        "budget": budget_payload(budget),
        "expenses": [expense_payload(expense) for expense in expenses],
    }

@login_required
def budget_list(request):
    budgets = Budget.objects.filter(user=request.user).exclude(user=None)
    print(f"User: {request.user}, Budgets: {budgets}")
    all_budgets =  Budget.objects.all()
    print(f"All Budgets: {all_budgets}")
    return render(request, 'util/budget_list.html', {'budgets': budgets})

@csrf_exempt
@require_POST
def create_budget_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to create a budget."},
            status=401,
        )

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    form = BudgetForm(
        {
            "name": data.get("name", ""),
            "amount": data.get("amount", ""),
        }
    )

    if not form.is_valid():
        return JsonResponse(
            {
                "error": "Budget could not be created.",
                "errors": form.errors,
            },
            status=400,
        )

    budget = form.save(commit=False)
    budget.user = request.user
    budget.is_bills_budget = False
    budget.save()

    return JsonResponse(
        {
            "budget": budget_payload(budget)
        },
        status=201,
    )

@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def budget_api(request, budget_id):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to manage a budget."},
            status=401,
        )

    budget = get_object_or_404(Budget, id=budget_id, user=request.user)

    if request.method == "DELETE":
        if budget.is_bills_budget:
            return JsonResponse(
                {"error": "The default Bills budget cannot be deleted."},
                status=400,
            )

        budget.delete()
        return JsonResponse(
            {
                "deleted": True,
                "budget_id": budget_id,
                "budgets": budgets_payload(request.user),
            }
        )

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    form = BudgetForm(
        {
            "name": data.get("name", ""),
            "amount": data.get("amount", ""),
        },
        instance=budget,
    )

    if not form.is_valid():
        return JsonResponse(
            {
                "error": "Budget could not be updated.",
                "errors": form.errors,
            },
            status=400,
        )

    budget = form.save()
    return JsonResponse({"budget": budget_payload(budget)})

@csrf_exempt
@require_POST
def copy_budget_api(request, budget_id):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to copy a budget."},
            status=401,
        )

    original_budget = get_object_or_404(Budget, id=budget_id, user=request.user)

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    copied_budget = Budget.objects.create(
        user=request.user,
        name=data.get("name") or f"{original_budget.name} Copy",
        amount=original_budget.amount,
        is_bills_budget=False,
    )

    original_expenses = Expense.objects.filter(budget=original_budget, user=request.user)
    expense_mode = data.get("expense_mode", "all")

    if expense_mode == "selected":
        expense_ids = data.get("expense_ids", [])

        if not isinstance(expense_ids, list):
            return JsonResponse(
                {
                    "error": "Expense selection is invalid.",
                    "errors": {"expense_ids": ["Expected a list of expense IDs."]},
                },
                status=400,
            )

        original_expenses = original_expenses.filter(id__in=expense_ids)

    copied_expenses = [
        Expense(
            user=request.user,
            budget=copied_budget,
            name=expense.name,
            amount=expense.amount,
            due_date=expense.due_date,
            due_day=expense.due_day,
            cleared=False,
        )
        for expense in original_expenses
    ]
    Expense.objects.bulk_create(copied_expenses)

    return JsonResponse(budget_detail_payload(copied_budget), status=201)

@csrf_exempt
@require_http_methods(["GET", "POST"])
def budget_expenses_api(request, budget_id):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to view expenses."},
            status=401,
        )

    budget = get_object_or_404(Budget, id=budget_id, user=request.user)

    if request.method == "GET":
        return JsonResponse(budget_detail_payload(budget))

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    form = ExpenseForm(
        {
            "name": data.get("name", ""),
            "amount": data.get("amount", ""),
        }
    )

    if not form.is_valid():
        return JsonResponse(
            {
                "error": "Expense could not be created.",
                "errors": form.errors,
            },
            status=400,
        )

    expense = form.save(commit=False)
    expense.user = request.user
    expense.budget = budget
    expense.due_date = data.get("due_date") or None
    expense.due_day = parse_due_day(data)
    expense.save()

    return JsonResponse(budget_detail_payload(budget), status=201)

@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def expense_api(request, expense_id):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to manage expenses."},
            status=401,
        )

    expense = get_object_or_404(Expense, id=expense_id, user=request.user)
    budget = expense.budget

    if request.method == "DELETE":
        expense.delete()
        return JsonResponse(budget_detail_payload(budget))

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    form = ExpenseForm(
        {
            "name": data.get("name", ""),
            "amount": data.get("amount", ""),
        },
        instance=expense,
    )

    if not form.is_valid():
        return JsonResponse(
            {
                "error": "Expense could not be updated.",
                "errors": form.errors,
            },
            status=400,
        )

    expense = form.save(commit=False)
    expense.due_date = data.get("due_date") or None
    expense.due_day = parse_due_day(data)
    expense.save()
    return JsonResponse(budget_detail_payload(budget))

@csrf_exempt
@require_POST
def clear_expense_api(request, expense_id):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to clear expenses."},
            status=401,
        )

    expense = get_object_or_404(Expense, id=expense_id, user=request.user)
    expense.cleared = not expense.cleared
    expense.save(update_fields=["cleared"])

    return JsonResponse(budget_detail_payload(expense.budget))

@csrf_exempt
@require_POST
def logout_api(request):
    logout(request)
    return JsonResponse({"logged_out": True})

@csrf_exempt
@require_http_methods(["GET", "POST"])
def transaction_period_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to manage a transaction period."},
            status=401,
        )

    if request.method == "GET":
        period = TransactionPeriod.objects.filter(user=request.user).first()
        return JsonResponse({"period": transaction_period_payload(period)})

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    pay_date = data.get("pay_date", "")
    frequency = data.get("frequency", "")

    errors = {}

    if not pay_date:
        errors["pay_date"] = ["Pay date is required."]
        parsed_pay_date = None
    else:
        try:
            parsed_pay_date = date.fromisoformat(pay_date)
        except ValueError:
            parsed_pay_date = None
            errors["pay_date"] = ["Enter a valid pay date."]

    if frequency not in [TransactionPeriod.MONTHLY, TransactionPeriod.BIWEEKLY]:
        errors["frequency"] = ["Choose monthly or biweekly."]

    if errors:
        return JsonResponse(
            {"error": "Transaction period could not be saved.", "errors": errors},
            status=400,
        )

    period, _created = TransactionPeriod.objects.update_or_create(
        user=request.user,
        defaults={
            "pay_date": parsed_pay_date,
            "frequency": frequency,
        },
    )

    return JsonResponse({"period": transaction_period_payload(period)})

@csrf_exempt
@require_http_methods(["GET", "POST"])
def transactions_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to manage transactions."},
            status=401,
        )

    if request.method == "GET":
        period = TransactionPeriod.objects.filter(user=request.user).first()
        transactions = Transaction.objects.filter(user=request.user).order_by("-date", "-id")

        return JsonResponse(
            {
                "period": transaction_period_payload(period),
                "transactions": [transaction_payload(transaction) for transaction in transactions],
            }
        )

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    name = data.get("name", "")
    amount = data.get("amount", "")
    transaction_date = data.get("date", "")
    category = data.get("category", "")
    valid_categories = [choice[0] for choice in Transaction.CATEGORY_CHOICES]
    errors = {}

    if not name:
        errors["name"] = ["Name is required."]

    if amount in ("", None):
        errors["amount"] = ["Amount is required."]

    if not transaction_date:
        errors["date"] = ["Date is required."]
        parsed_transaction_date = None
    else:
        try:
            parsed_transaction_date = date.fromisoformat(transaction_date)
        except ValueError:
            parsed_transaction_date = None
            errors["date"] = ["Enter a valid transaction date."]

    if category not in valid_categories:
        errors["category"] = ["Choose a valid category."]

    if errors:
        return JsonResponse(
            {"error": "Transaction could not be created.", "errors": errors},
            status=400,
        )

    transaction = Transaction.objects.create(
        user=request.user,
        name=name,
        amount=amount,
        date=parsed_transaction_date,
        category=category,
    )

    return JsonResponse(
        {"transaction": transaction_payload(transaction)},
        status=201,
    )

@csrf_exempt
@require_http_methods(["GET", "POST"])
def period_overview_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to manage a period overview."},
            status=401,
        )

    overview = PeriodOverview.objects.filter(user=request.user).first()

    if request.method == "GET":
        return JsonResponse({"overview": period_overview_payload(overview)})

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "Invalid JSON.", "errors": {}},
            status=400,
        )

    errors = {}
    income = parse_decimal_field(data, "income", errors)
    surprises = parse_decimal_field(data, "surprises", errors)
    savings = parse_decimal_field(data, "savings", errors)

    if errors:
        return JsonResponse(
            {"error": "Period overview could not be saved.", "errors": errors},
            status=400,
        )

    overview, _created = PeriodOverview.objects.update_or_create(
        user=request.user,
        defaults={
            "income": income,
            "surprises": surprises,
            "savings": savings,
        },
    )

    return JsonResponse({"overview": period_overview_payload(overview)})

def budget_data_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to view budgets."},
            status=401,
        )

    ensure_bills_budget(request.user)
    budgets = Budget.objects.filter(user=request.user).order_by("-is_bills_budget", "date_added", "id")
    data = {
         "user": {
            "id": request.user.id,
            "name": request.user.first_name,
            "username": request.user.username,
            "email": request.user.email,
        },
        "budgets": [
            {
                "id": budget.id,
                "name": budget.name,
                "amount": float(budget.amount),
                "date_added": budget.date_added.isoformat() if budget.date_added else None,
                "is_bills_budget": budget.is_bills_budget,
                "spent": float(budget.total_expenses()),
                "remaining": float(budget.amount - budget.planned_expenses()),
            }
            for budget in budgets
        ]
    }
    return JsonResponse(data)
    

def edit_budget(request, budget_id):
    budget = get_object_or_404(Budget, id=budget_id)

    if request.method == 'POST':
        form = BudgetForm(request.POST, instance=budget)
        if form.is_valid():
            form.save()
            return redirect('budget_list')
    else:
        form = BudgetForm(instance=budget)

    return render(request, 'util/edit_budget.html', {'form': form, 'budget': budget})


def expenses(request, budget_id):
    budget = Budget.objects.get(pk=budget_id)
    expenses = Expense.objects.filter(budget=budget)
    total_expenses = budget.total_expenses()
    remaining_budget = budget.amount - total_expenses

    return render(request, 'util/expenses.html', {
        'budget': budget,
        'expenses': expenses,
        'total_expenses': total_expenses,
        'remaining_budget': remaining_budget,
    })

@login_required
def add_budget(request):
    if request.method == 'POST':
        form = BudgetForm(request.POST)
        if form.is_valid():
            budget = form.save(commit=False)
            budget.user=request.user
            budget.save()
            return redirect('budget_list')
    else:
        form = BudgetForm()
    return render(request, 'util/add_budget.html', {'form': form})

@login_required
def add_expense(request, budget_id):
    budget = Budget.objects.get(id=budget_id)
    if request.method == 'POST':
        form = ExpenseForm(request.POST)
        if form.is_valid():
            expense = form.save(commit=False)
            expense.user=request.user
            expense.budget=budget
            expense.save()
            return redirect('expenses', budget_id=budget_id)
    else:
        form = ExpenseForm()

    return render(request, 'util/add_expense.html', {'form': form, 'budget_id': budget_id})

def edit_expense(request, expense_id):
    expense = get_object_or_404(Expense, id=expense_id)

    if request.method == 'POST':
        form = ExpenseForm(request.POST, instance=expense)
        if form.is_valid():
            form.save()
            return redirect('expenses', budget_id=expense.budget.id)
    else:
        form = ExpenseForm(instance=expense)

    return render(request, 'util/edit_expense.html', {'form': form, 'expense': expense})

def delete_budget(request, budget_id):
    budget = get_object_or_404(Budget, pk=budget_id)
    if request.method == 'POST':
        budget.delete()
        return redirect('budget_list')
    return render(request, 'util/delete_budget.html', {'budget': budget})

def delete_expense(request, budget_id, expense_id):
    budget = get_object_or_404(Budget, pk=budget_id)
    expense = get_object_or_404(Expense, pk=expense_id)
    if request.method == 'POST':
        expense.delete()
        return redirect('expenses', budget_id=budget_id)
    return render(request, 'util/delete_expense.html', {'budget' : budget, 'expense': expense})

