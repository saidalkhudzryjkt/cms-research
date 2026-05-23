<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\ArticleController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\PortfolioController;
use App\Http\Controllers\Api\V1\StatsController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\ResearchController;
use App\Http\Controllers\Api\V1\VaultController;
use App\Http\Controllers\Api\V1\SessionController;
use App\Http\Controllers\Api\V1\AuditController;
use App\Http\Controllers\Api\V1\SearchController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Middleware\JwtAuthenticate;
use App\Http\Middleware\AuthorizeRoles;

Route::prefix('v1')->group(function () {
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::post('auth/refresh', [AuthController::class, 'refresh']);
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me'])->middleware(JwtAuthenticate::class);

    Route::get('articles', [ArticleController::class, 'index']);
    Route::get('articles/id/{id}', [ArticleController::class, 'byId']);
    Route::get('articles/{slug}', [ArticleController::class, 'bySlug']);
    Route::post('articles', [ArticleController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('articles/{id}', [ArticleController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('articles/{id}', [ArticleController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::post('articles/{id}/publish', [ArticleController::class, 'publish'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::post('articles/{id}/unpublish', [ArticleController::class, 'unpublish'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);

    Route::get('media', [MediaController::class, 'index'])->middleware(JwtAuthenticate::class);
    Route::post('media/upload', [MediaController::class, 'upload'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('media/{id}', [MediaController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('portfolio', [PortfolioController::class, 'index']);
    Route::get('portfolio/{slug}', [PortfolioController::class, 'show']);
    Route::post('portfolio', [PortfolioController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('portfolio/{id}', [PortfolioController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('portfolio/{id}', [PortfolioController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('stats/dashboard', [StatsController::class, 'dashboard'])->middleware(JwtAuthenticate::class);
    Route::get('stats/detailed', [StatsController::class, 'detailed'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('categories', [CategoryController::class, 'index']);
    Route::post('categories', [CategoryController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('categories/{id}', [CategoryController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('categories/{id}', [CategoryController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('tags', [TagController::class, 'index']);
    Route::post('tags', [TagController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('tags/{id}', [TagController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('tags/{id}', [TagController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('users', [UserController::class, 'index'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::post('users', [UserController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::patch('users/{id}', [UserController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::delete('users/{id}', [UserController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::patch('profile', [UserController::class, 'updateProfile'])->middleware(JwtAuthenticate::class);
    Route::patch('profile/password', [UserController::class, 'updatePassword'])->middleware(JwtAuthenticate::class);

    Route::get('research', [ResearchController::class, 'index']);
    Route::get('research/{slug}', [ResearchController::class, 'show']);
    Route::post('research', [ResearchController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('research/{id}', [ResearchController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('research/{id}', [ResearchController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('vault', [VaultController::class, 'index'])->middleware(JwtAuthenticate::class);
    Route::get('vault/{slug}', [VaultController::class, 'show'])->middleware(JwtAuthenticate::class);
    Route::post('vault', [VaultController::class, 'store'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::patch('vault/{id}', [VaultController::class, 'update'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin,editor']);
    Route::delete('vault/{id}', [VaultController::class, 'destroy'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('sessions', [SessionController::class, 'index'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);
    Route::post('sessions/{id}/revoke', [SessionController::class, 'revoke'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('audit-logs', [AuditController::class, 'index'])->middleware([JwtAuthenticate::class, AuthorizeRoles::class . ':admin']);

    Route::get('search', [SearchController::class, 'search']);
    Route::post('password-reset/forgot', [PasswordResetController::class, 'forgot']);
    Route::post('password-reset/reset', [PasswordResetController::class, 'reset']);
    Route::get('password-reset/verify', [PasswordResetController::class, 'verify']);
});
