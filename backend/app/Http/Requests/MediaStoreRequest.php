<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MediaStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => [
                'required',
                'string',
                'max:255',
                Rule::unique('media', 'title')
                    ->where('type', $this->input('type')),
            ],
            'type' => [
                'required',
                Rule::in(['anime', 'drama', 'manga', 'light_novel']),
            ],
            'genre' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'release_year' => [
                'nullable',
                'integer',
                'digits:4',
                'min:1900',
                'max:2100',
            ],
            'poster_url' => ['nullable', 'url', 'max:255'],
            'poster' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media dengan tipe tersebut sudah tersedia.',
            'type.required' => 'Tipe media wajib dipilih.',
            'type.in' => 'Tipe media harus anime, drama, manga, atau light_novel.',
            'release_year.integer' => 'Tahun rilis harus berupa angka.',
            'poster_url.url' => 'Poster harus menggunakan URL yang valid.',
            'poster.image' => 'File poster harus berupa gambar.',
            'poster.mimes' => 'Format poster harus JPG, JPEG, PNG, atau WEBP.',
            'poster.max' => 'Ukuran poster maksimal 2 MB.',
        ];
    }
}
