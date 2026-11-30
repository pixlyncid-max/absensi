<?php

namespace App\Actions;

use App\Models\Attendance;
use App\Models\Seminar;
use Illuminate\Database\QueryException;

class RecordAttendanceAction
{
    /**
     * @param  array{
     *     email?: ?string,
     *     full_name: string,
     *     address: string,
     *     institution?: ?string,
     *     phone?: ?string
     * }  $data
     * @return array{attendance: Attendance, duplicate: bool}
     */
    public function execute(
        Seminar $seminar,
        array $data,
        ?string $ipAddress = null,
        ?string $userAgent = null,
    ): array {
        $rawEmail = isset($data['email']) ? trim((string) $data['email']) : '';
        $normalizedEmail = $rawEmail !== '' ? mb_strtolower($rawEmail) : null;

        if ($normalizedEmail !== null) {
            $existing = $seminar->attendances()
                ->where('email', $normalizedEmail)
                ->first();

            if ($existing !== null) {
                return [
                    'attendance' => $existing,
                    'duplicate' => true,
                ];
            }
        }

        try {
            $attendance = $seminar->attendances()->create([
                'email' => $normalizedEmail,
                'full_name' => $data['full_name'],
                'address' => $data['address'],
                'institution' => $data['institution'] ?? null,
                'phone' => $data['phone'] ?? null,
                'attended_at' => now(),
                'ip_address' => $ipAddress,
                'user_agent' => $userAgent,
            ]);

            return [
                'attendance' => $attendance,
                'duplicate' => false,
            ];
        } catch (QueryException $exception) {
            if ($normalizedEmail !== null) {
                $duplicate = $seminar->attendances()
                    ->where('email', $normalizedEmail)
                    ->first();

                if ($duplicate !== null) {
                    return [
                        'attendance' => $duplicate,
                        'duplicate' => true,
                    ];
                }
            }

            throw $exception;
        }
    }
}
