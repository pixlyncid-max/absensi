<?php

namespace App\Http\Requests\Admin;

use App\Enums\SeminarStatus;
use App\Models\Seminar;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UpdateSeminarRequest extends FormRequest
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
        /** @var Seminar $seminar */
        $seminar = $this->route('seminar');

        return [
            'title' => ['required', 'string', 'min:3', 'max:180'],
            'slug' => [
                'required',
                'string',
                'max:180',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('seminars', 'slug')->ignore($seminar->id),
            ],
            'description' => ['nullable', 'string', 'max:2000'],
            'venue' => ['required', 'string', 'min:3', 'max:200'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'attendance_opens_at' => ['required', 'date'],
            'attendance_closes_at' => ['required', 'date', 'after:attendance_opens_at'],
            'status' => ['required', Rule::in(SeminarStatus::values())],
            'cover_image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_cover' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return (new StoreSeminarRequest())->messages();
    }
}
