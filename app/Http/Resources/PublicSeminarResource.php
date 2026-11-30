<?php

namespace App\Http\Resources;

use App\Enums\SeminarStatus;
use App\Models\Seminar;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Seminar
 */
class PublicSeminarResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $tz = (string) config('app.timezone', 'Asia/Makassar');
        $tzLabel = $this->timezoneAbbreviation($tz);
        $startsAt = $this->starts_at?->copy()->timezone($tz)->locale('id');
        $endsAt = $this->ends_at?->copy()->timezone($tz)->locale('id');
        $opensAt = $this->attendance_opens_at?->copy()->timezone($tz)->locale('id');
        $closesAt = $this->attendance_closes_at?->copy()->timezone($tz)->locale('id');

        return [
            'slug' => $this->slug,
            'title' => $this->title,
            'description' => $this->description,
            'venue' => $this->venue,
            'cover_image' => $this->cover_image,
            'event_type_label' => 'Seminar NSA',
            'date_label' => $startsAt?->translatedFormat('l, j F Y'),
            'time_range_label' => ($startsAt && $endsAt)
                ? sprintf('%s - %s %s', $startsAt->format('H.i'), $endsAt->format('H.i'), $tzLabel)
                : null,
            'attendance_opens_label' => $opensAt
                ? sprintf('%s, %s %s', $opensAt->translatedFormat('l, j F Y'), $opensAt->format('H.i'), $tzLabel)
                : null,
            'attendance_closes_label' => $closesAt
                ? sprintf('%s, %s %s', $closesAt->translatedFormat('l, j F Y'), $closesAt->format('H.i'), $tzLabel)
                : null,
            'status' => $this->status?->value,
            'availability' => $this->resolveAvailability(),
        ];
    }

    private function resolveAvailability(): string
    {
        if ($this->isAcceptingAttendance()) {
            return 'open';
        }

        if ($this->status === SeminarStatus::Closed) {
            return 'closed';
        }

        if ($this->status === SeminarStatus::Draft) {
            return 'upcoming';
        }

        if ($this->attendance_opens_at && now()->lt($this->attendance_opens_at)) {
            return 'upcoming';
        }

        return 'closed';
    }

    private function timezoneAbbreviation(string $timezone): string
    {
        return match ($timezone) {
            'Asia/Jakarta' => 'WIB',
            'Asia/Makassar' => 'WITA',
            'Asia/Jayapura' => 'WIT',
            default => $timezone,
        };
    }
}
