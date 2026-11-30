<?php

namespace App\Http\Resources\Admin;

use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Attendance
 */
class AdminAttendanceResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $tzLabel = match ($tz) {
            'Asia/Jakarta' => 'WIB',
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => $tz,
        };

        $attendedAt = $this->attended_at?->copy()->timezone($tz)->locale('id');

        return [
            'id' => $this->id,
            'seminar_id' => $this->seminar_id,
            'seminar_title' => $this->whenLoaded('seminar', fn () => $this->seminar?->title),
            'seminar_slug' => $this->whenLoaded('seminar', fn () => $this->seminar?->slug),
            'email' => $this->email,
            'full_name' => $this->full_name,
            'address' => $this->address,
            'institution' => $this->institution,
            'phone' => $this->phone,
            'attended_time_short' => $attendedAt?->format('H.i'),
            'attended_at_label' => $attendedAt
                ? sprintf('%s, %s %s', $attendedAt->translatedFormat('l, j F Y'), $attendedAt->format('H.i'), $tzLabel)
                : null,
        ];
    }
}
