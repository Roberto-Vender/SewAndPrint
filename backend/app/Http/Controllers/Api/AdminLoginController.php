<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;

class AdminLoginController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'username' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);

        $username = (string) config('ticketflow.admin_username');
        $password = (string) config('ticketflow.admin_password');

        if ($username === '' || $password === '') {
            return response()->json(['message' => 'Administrator login has not been configured.'], 503);
        }

        if (! hash_equals($username, $credentials['username']) || ! hash_equals($password, $credentials['password'])) {
            return response()->json(['message' => 'The username or password is incorrect.'], 401);
        }

        $expiresAt = now()->addHours(8)->timestamp;
        $token = Crypt::encryptString(json_encode([
            'username' => $username,
            'credential_hash' => hash('sha256', $password),
            'expires_at' => $expiresAt,
        ], JSON_THROW_ON_ERROR));

        return response()->json([
            'token' => $token,
            'expires_at' => $expiresAt,
        ]);
    }
}
