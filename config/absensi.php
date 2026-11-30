<?php

return [
    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin NSA'),
        'email' => env('ADMIN_EMAIL', 'admin@nsa.or.id'),
        'password' => env('ADMIN_PASSWORD', 'password'),
    ],

    'google' => [
        'service_account_path' => env(
            'GOOGLE_SERVICE_ACCOUNT_PATH',
            storage_path('app/google/service-account.json'),
        ),
    ],
];
