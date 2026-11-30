<?php

namespace App\Http\Resources\Admin;

use App\Models\Seminar;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Seminar
 */
class AdminSeminarResource extends JsonResource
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

        $startsAt = $this->starts_at?->copy()->timezone($tz)->locale('id');
        $endsAt = $this->ends_at?->copy()->timezone($tz)->locale('id');
        $opensAt = $this->attendance_opens_at?->copy()->timezone($tz)->locale('id');
        $closesAt = $this->attendance_closes_at?->copy()->timezone($tz)->locale('id');

        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'venue' => $this->venue,
            'cover_image' => $this->cover_image,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'is_accepting_attendance' => $this->isAcceptingAttendance(),
            'starts_at' => $startsAt?->format('Y-m-d\TH:i'),
            'ends_at' => $endsAt?->format('Y-m-d\TH:i'),
            'attendance_opens_at' => $opensAt?->format('Y-m-d\TH:i'),
            'attendance_closes_at' => $closesAt?->format('Y-m-d\TH:i'),
            'date_label' => $startsAt?->translatedFormat('l, j F Y'),
            'time_range_label' => ($startsAt && $endsAt)
                ? sprintf('%s - %s %s', $startsAt->format('H.i'), $endsAt->format('H.i'), $tzLabel)
                : null,
            'public_url' => url("/s/{$this->slug}"),
            'attendances_count' => $this->whenCounted('attendances'),
        ];
    }
}
