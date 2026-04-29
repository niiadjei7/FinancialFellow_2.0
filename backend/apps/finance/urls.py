from django.urls import path, include
from .views import budget_list, expenses, add_budget, add_expense, delete_budget, delete_expense
from .views import welcome_screen, register_view, login_view, profile,budget_data_api, edit_expense

urlpatterns = [
    path('', welcome_screen, name='welcome_screen'),
    path('register/', register_view, name='register'),
    path('login/', login_view, name='login'),
    path('profile/', profile, name='profile'),
]