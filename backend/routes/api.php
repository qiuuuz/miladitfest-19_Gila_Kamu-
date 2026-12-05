<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

// 1. Auth
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// 2. Public Directory, Events, Join Request & Reports
Route::get('/categories', [PublicController::class, 'categories']);
Route::get('/communities', [PublicController::class, 'communities']);
Route::get('/communities/{slug}', [PublicController::class, 'showCommunity']);
Route::post('/communities/{slug}/join-requests', [PublicController::class, 'submitJoinRequest']);
Route::get('/events', [PublicController::class, 'events']);
Route::get('/events/{idOrSlug}', [PublicController::class, 'showEvent']);
Route::post('/events/{idOrSlug}/register', [PublicController::class, 'registerEvent']);
Route::post('/reports', [PublicController::class, 'submitReport']);

// 3. Community Admin Dashboard
Route::prefix('dashboard')
    ->middleware(['auth:sanctum', 'role:community_admin,organizer'])
    ->group(function () {
        Route::get('/communities', [DashboardController::class, 'communities']);
        Route::post('/communities', [DashboardController::class, 'storeCommunity']);
        Route::put('/communities/{id}', [DashboardController::class, 'updateCommunity']);

        Route::get('/events', [DashboardController::class, 'events']);
        Route::post('/events', [DashboardController::class, 'storeEvent']);
        Route::put('/events/{id}', [DashboardController::class, 'updateEvent']);
        Route::delete('/events/{id}', [DashboardController::class, 'deleteEvent']);

        Route::get('/join-requests', [DashboardController::class, 'joinRequests']);
        Route::patch('/join-requests/{id}', [DashboardController::class, 'updateJoinRequestStatus']);
    });

// 4. Internal Platform Staff Panel (Admin, Moderator, Developer)
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'role:admin,moderator,developer'])
    ->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);
        Route::get('/communities', [AdminController::class, 'communities']);
        Route::patch('/communities/{id}/moderate', [AdminController::class, 'moderateCommunity']);
        Route::get('/reports', [AdminController::class, 'reports']);
        Route::patch('/reports/{id}', [AdminController::class, 'updateReportStatus']);

        Route::middleware('role:admin,developer')->group(function () {
            Route::post('/categories', [AdminController::class, 'storeCategory']);
            Route::put('/categories/{id}', [AdminController::class, 'updateCategory']);
            Route::delete('/categories/{id}', [AdminController::class, 'deleteCategory']);
        });
    });
