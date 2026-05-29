<?php

use App\Http\Controllers\PostController;
use App\Http\Controllers\BotController;
use App\Http\Controllers\PatagoniaController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::resource('posts', PostController::class);

    Route::resource('patagonia', PatagoniaController::class);

    Route::post('patagonia/withdraw', [PatagoniaController::class, 'withdraw'])->name('patagonia.withdraw');
});


Route::post('/telegram-webhook', [BotController::class, 'handle']);

require __DIR__.'/settings.php';
