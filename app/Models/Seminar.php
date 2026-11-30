<?php

namespace App\Models;

use App\Enums\SeminarStatus;
use Carbon\CarbonInterface;
use Database\Factories\SeminarFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Seminar extends Model
{
    /** @use HasFactory<SeminarFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'slug',
        'description',
        'venue',
        'starts_at',
        'ends_at',
        'attendance_opens_at',
        'attendance_closes_at',
        'cover_image',
        'status',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'attendance_opens_at' => 'datetime',
            'attendance_closes_at' => 'datetime',
            'status' => SeminarStatus::class,
        ];
    }

    /**
     * @return HasMany<Attendance, $this>
     */
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    /**
     * Seminar yang berstatus buka dan sedang berada di dalam rentang jam absensi.
     *
     * @param  Builder<Seminar>  $query
     * @return Builder<Seminar>
     */
    public function scopeAcceptingAttendance(Builder $query, ?CarbonInterface $at = null): Builder
    {
        $moment = $at ?? now();

        return $query
            ->where('status', SeminarStatus::Open->value)
            ->where('attendance_opens_at', '<=', $moment)
            ->where('attendance_closes_at', '>=', $moment);
    }

    public function isAcceptingAttendance(?CarbonInterface $at = null): bool
    {
        $moment = $at ?? now();

        return $this->status === SeminarStatus::Open
            && $this->attendance_opens_at !== null
            && $this->attendance_closes_at !== null
            && $moment->betweenIncluded($this->attendance_opens_at, $this->attendance_closes_at);
    }
}
