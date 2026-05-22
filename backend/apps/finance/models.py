from django.db import models
from django.contrib.auth.models import User

class Budget(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date_added = models.DateTimeField(auto_now_add=True)
    is_bills_budget = models.BooleanField(default=False)

    def __str__(self):
        return self.name
    
    def total_expenses(self):
        return self.expense_set.filter(cleared=False).aggregate(models.Sum('amount'))['amount__sum'] or 0

    def planned_expenses(self):
        return self.expense_set.aggregate(models.Sum('amount'))['amount__sum'] or 0

class Expense(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    budget = models.ForeignKey(Budget, on_delete=models.CASCADE)
    due_date = models.DateField(null=True, blank=True)
    due_day = models.PositiveSmallIntegerField(null=True, blank=True)
    cleared = models.BooleanField(default=False)

    def __str__(self):
        return self.name

class TransactionPeriod(models.Model):
    MONTHLY = "monthly"
    BIWEEKLY = "biweekly"

    FREQUENCY_CHOICES = [
        (MONTHLY, "Monthly"),
        (BIWEEKLY, "Biweekly"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE)
    pay_date = models.DateField()
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES)

    def __str__(self):
        return f"{self.user.username} - {self.frequency}"

class Transaction(models.Model):
    DINING = "dining"
    GROCERIES = "groceries"
    TRANSPORTATION = "transportation"
    ENTERTAINMENT = "entertainment"
    SHOPPING = "shopping"
    INCOME = "income"

    CATEGORY_CHOICES = [
        (DINING, "Dining"),
        (GROCERIES, "Groceries"),
        (TRANSPORTATION, "Transportation"),
        (ENTERTAINMENT, "Entertainment"),
        (SHOPPING, "Shopping"),
        (INCOME, "Income"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField()
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    date_added = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class PeriodOverview(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    income = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    surprises = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    savings = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.user.username} period overview"
    
class Bill(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    budget = models.ForeignKey(Budget, on_delete=models.CASCADE, null=True, blank=True)
    name = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_date = models.DateField()

    def __str__(self):
        return self.name

