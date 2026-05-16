from django.urls import path, include
from .views import budget_list, expenses, add_budget, add_expense, delete_budget, delete_expense
from .views import login_api, create_budget_api, budget_api, copy_budget_api, budget_expenses_api, expense_api, clear_expense_api, logout_api
from .views import period_overview_api, transaction_period_api, transactions_api
from .views import welcome_screen, register_view, profile,budget_data_api, edit_expense, edit_budget, register_api
from django.contrib.auth.views import LogoutView, LoginView

urlpatterns = [
    path('', welcome_screen, name='welcome_screen'),
    path('register/', register_view, name='register'),
    path("api/register/", register_api, name="register_api"),

    path('login/', LoginView.as_view(), name='login'),
    path("api/login/", login_api, name="login_api"),
    path("api/logout/", logout_api, name="logout_api"),

    path('profile/', profile, name='profile'),
    path('budgets/', budget_list, name='budget_list'),
    path('api/budget_data/', budget_data_api, name='budget_data_api'), 
    path('api/budgets/',create_budget_api, name="create_budget_api"),
    path('api/budgets/<int:budget_id>/', budget_api, name="budget_api"),
    path('api/budgets/<int:budget_id>/copy/', copy_budget_api, name="copy_budget_api"),
    path('api/budgets/<int:budget_id>/expenses/', budget_expenses_api, name="budget_expenses_api"),
    path('api/expenses/<int:expense_id>/', expense_api, name="expense_api"),
    path('api/expenses/<int:expense_id>/clear/', clear_expense_api, name="clear_expense_api"),
    path('api/transaction-period/', transaction_period_api, name="transaction_period_api"),
    path('api/transactions/', transactions_api, name="transactions_api"),
    path('api/period-overview/', period_overview_api, name="period_overview_api"),

    path('expenses/<int:budget_id>/', expenses, name='expenses'),
    path('add_budget/', add_budget, name='add_budget'),
    path('add_expense/<int:budget_id>/', add_expense, name='add_expense'),
    path('edit_expense/<int:expense_id>/', edit_expense, name='edit_expense'),
    path('edit_budget/<int:budget_id>/', edit_budget, name='edit_budget'),
    path('logout/', LogoutView.as_view(), name='logout'),

    path('delete_budget/<int:budget_id>/', delete_budget, name='delete_budget'),
    path('delete_expense/<int:budget_id>/<int:expense_id>/', delete_expense, name='delete_expense'),
    path('accounts/', include('django.contrib.auth.urls')),
]
