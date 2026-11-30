<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $sanitize = static fn (?string $value): string => trim(strip_tags((string) $value));
        $nullable = static function (?string $value) use ($sanitize): ?string {
            $clean = $sanitize($value);

            return $clean === '' ? null : $clean;
        };

        $email = $nullable($this->input('email'));

        $this->merge([
            'email' => $email !== null ? mb_strtolower($email) : null,
            'full_name' => $sanitize($this->input('full_name')),
            'address' => $sanitize($this->input('address')),
            'institution' => $nullable($this->input('institution')),
            'phone' => $nullable($this->input('phone')),
        ]);
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['nullable', 'string', 'email:rfc', 'max:255'],
            'full_name' => ['required', 'string', 'min:2', 'max:120'],
            'address' => ['required', 'string', 'min:5', 'max:500'],
            'institution' => ['nullable', 'string', 'min:2', 'max:150'],
            'phone' => ['nullable', 'string', 'min:8', 'max:25', 'regex:/^[0-9+\-\s()]{8,25}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.email' => 'Format email tidak valid. Contoh: nama@email.com.',
            'email.max' => 'Email maksimal 255 karakter.',
            'full_name.required' => 'Nama lengkap wajib diisi.',
            'full_name.min' => 'Nama lengkap minimal 2 karakter.',
            'full_name.max' => 'Nama lengkap maksimal 120 karakter.',
            'address.required' => 'Alamat wajib diisi.',
            'address.min' => 'Alamat minimal 5 karakter.',
            'address.max' => 'Alamat maksimal 500 karakter.',
            'institution.min' => 'Asal instansi minimal 2 karakter.',
            'institution.max' => 'Asal instansi maksimal 150 karakter.',
            'phone.min' => 'Nomor handphone minimal 8 digit.',
            'phone.max' => 'Nomor handphone maksimal 25 karakter.',
            'phone.regex' => 'Nomor handphone hanya boleh berisi angka, spasi, +, atau tanda hubung.',
        ];
    }
}
