<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use JsonException;
use Symfony\Component\HttpFoundation\Response;

class RequireAdminToken
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        $username = (string) config('ticketflow.admin_username');
        $password = (string) config('ticketflow.admin_password');

        if ($token === null || $username === '' || $password === '') {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        try {
            $payload = json_decode(Crypt::decryptString($token), true, 512, JSON_THROW_ON_ERROR);
        } catch (DecryptException|JsonException) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if (! is_array($payload)
            || ($payload['username'] ?? null) !== $username
            || ($payload['credential_hash'] ?? null) !== hash('sha256', $password)
            || ! is_int($payload['expires_at'] ?? null)
            || $payload['expires_at'] <= now()->timestamp) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        return $next($request);
    }
}
