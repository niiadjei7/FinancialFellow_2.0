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
from .models import Budget, Expense
from .forms import BudgetForm, ExpenseForm, RegisterForm
import json


def register_view(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)

        if form.is_valid():
            user = form.save()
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

    return {
        "id": budget.id,
        "name": budget.name,
        "amount": float(budget.amount),
        "spent": float(spent),
        "remaining": float(budget.amount - spent),
    }

def budgets_payload(user):
    budgets = Budget.objects.filter(user=user)

    return [budget_payload(budget) for budget in budgets]

def expense_payload(expense):
    return {
        "id": expense.id,
        "name": expense.name,
        "amount": float(expense.amount),
        "budget_id": expense.budget_id,
    }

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
        budget.delete()
        return JsonResponse({"deleted": True, "budget_id": budget_id})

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

    form.save()
    return JsonResponse(budget_detail_payload(budget))

@csrf_exempt
@require_POST
def logout_api(request):
    logout(request)
    return JsonResponse({"logged_out": True})

def budget_data_api(request):
    if not request.user.is_authenticated:
        return JsonResponse(
            {"error": "You must be logged in to view budgets."},
            status=401,
        )

    budgets = Budget.objects.filter(user=request.user)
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
                "spent": float(budget.total_expenses()),
                "remaining": float(budget.amount - budget.total_expenses()),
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

