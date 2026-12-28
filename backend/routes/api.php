<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserMediaController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RatingController;

// ===============================================
// 1. JWT AUTHENTICATION
// ===============================================

Route::prefix('auth')->group(function () {

    // Public routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Protected routes
    Route::middleware('auth:api')->group(function () {

        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

    });
});

// ===============================================
// 2. PUBLIC MEDIA
// MODUL 6: Dipindahkan ke luar middleware auth
// ===============================================

Route::apiResource('media', MediaController::class)
    ->only(['index', 'show']);

// ===============================================
// 3. PROTECTED ROUTES
// ===============================================

Route::middleware('auth:api')->group(function () {

    Route::get('/user', function (Request $request) {

        return response()->json([
            'success' => true,
            'user' => $request->user(),
        ]);

    });

    // User Media Collection
    Route::post(
        '/users/{user}/media/{media}',
        [UserMediaController::class, 'attach']
    );

    Route::delete(
        '/users/{user}/media/{media}',
        [UserMediaController::class, 'detach']
    );

    Route::get('/media/{medium}/rating',
        [RatingController::class, 'show']);

    Route::post('/media/{medium}/rating',
        [RatingController::class, 'store']);

    Route::patch('/media/{medium}/rating',
        [RatingController::class, 'update']);

    Route::delete('/media/{medium}/rating',
        [RatingController::class, 'destroy']);

});

// ===============================================
// 4. CREATOR ONLY
// ===============================================

// Creator Studio
Route::middleware(['auth:api', 'role:creator'])->group(function () {

    // Endpoint dari modul sebelumnya
    Route::apiResource('media', MediaController::class)
        ->only(['store', 'update', 'destroy']);

    // Endpoint Creator Studio Modul 6
    Route::prefix('creator')->group(function () {

        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'medium'])
            ->names('creator.media');

        // MODUL 6: Upload poster
        Route::post(
            'media/{medium}/poster',
            [MediaController::class, 'uploadPoster']
        );

    });

});
