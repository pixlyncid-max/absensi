<?php

namespace App\Http\Requests\Admin;

use App\Enums\SeminarStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreSeminarRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    protected function prepareForValidation(): void
    {
        $title = trim(strip_tags((string) $this->input('title')));
        $rawSlug = trim((string) $this->input('slug'));
        $slug = $rawSlug !== '' ? Str::slug($rawSlug) : Str::slug($title);

        $this->merge([
            'title' => $title,
            'slug' => $slug,
            'description' => trim(strip_tags((string) $this->input('description'))) ?: null,
            'venue' => trim(strip_tags((string) $this->input('venue'))),
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:180'],
            'slug' => ['required', 'string', 'max:180', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('seminars', 'slug')],
            'description' => ['nullable', 'string', 'max:2000'],
            'venue' => ['required', 'string', 'min:3', 'max:200'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'attendance_opens_at' => ['required', 'date'],
            'attendance_closes_at' => ['required', 'date', 'after:attendance_opens_at'],
            'status' => ['required', Rule::in(SeminarStatus::values())],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul seminar wajib diisi.',
            'title.min' => 'Judul seminar minimal 3 karakter.',
            'slug.required' => 'Slug URL wajib diisi.',
            'slug.regex' => 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).',
            'slug.unique' => 'Slug ini sudah digunakan oleh seminar lain.',
            'venue.required' => 'Lokasi seminar wajib diisi.',
            'starts_at.required' => 'Waktu mulai seminar wajib diisi.',
            'ends_at.required' => 'Waktu selesai seminar wajib diisi.',
            'ends_at.after' => 'Waktu selesai harus lebih lambat dari waktu mulai.',
            'attendance_opens_at.required' => 'Waktu buka absensi wajib diisi.',
            'attendance_closes_at.required' => 'Waktu tutup absensi wajib diisi.',
            'attendance_closes_at.after' => 'Waktu tutup absensi harus lebih lambat dari waktu buka.',
            'status.required' => 'Status seminar wajib dipilih.',
            'status.in' => 'Status seminar tidak valid.',
            'cover_image.image' => 'File sampul harus berupa gambar.',
            'cover_image.mimes' => 'Format gambar harus JPG, PNG, atau WebP.',
            'cover_image.max' => 'Ukuran gambar sampul maksimal 2 MB.',
        ];
    }
}
