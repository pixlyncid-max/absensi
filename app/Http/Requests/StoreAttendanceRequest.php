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

        $this->merge([
            'email' => mb_strtolower($sanitize($this->input('email'))),
            'full_name' => $sanitize($this->input('full_name')),
            'address' => $sanitize($this->input('address')),
            'institution' => $sanitize($this->input('institution')),
            'phone' => $sanitize($this->input('phone')),
        ]);
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email:rfc', 'max:255'],
            'full_name' => ['required', 'string', 'min:2', 'max:120'],
            'address' => ['required', 'string', 'min:5', 'max:500'],
            'institution' => ['required', 'string', 'min:2', 'max:150'],
            'phone' => ['required', 'string', 'min:8', 'max:25', 'regex:/^[0-9+\-\s()]{8,25}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid. Contoh: nama@email.com.',
            'email.max' => 'Email maksimal 255 karakter.',
            'full_name.required' => 'Nama lengkap wajib diisi.',
            'full_name.min' => 'Nama lengkap minimal 2 karakter.',
            'full_name.max' => 'Nama lengkap maksimal 120 karakter.',
            'address.required' => 'Alamat wajib diisi.',
            'address.min' => 'Alamat minimal 5 karakter.',
            'address.max' => 'Alamat maksimal 500 karakter.',
            'institution.required' => 'Asal instansi wajib diisi.',
            'institution.min' => 'Asal instansi minimal 2 karakter.',
            'institution.max' => 'Asal instansi maksimal 150 karakter.',
            'phone.required' => 'Nomor handphone wajib diisi.',
            'phone.min' => 'Nomor handphone minimal 8 digit.',
            'phone.max' => 'Nomor handphone maksimal 25 karakter.',
            'phone.regex' => 'Nomor handphone hanya boleh berisi angka, spasi, +, atau tanda hubung.',
        ];
    }
}
