<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $frontendIndex = public_path('index.html');

    return is_file($frontendIndex)
        ? response()->file($frontendIndex)
        : view('welcome');
});
