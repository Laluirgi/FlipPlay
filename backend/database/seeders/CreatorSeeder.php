<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::updateOrCreate(
            [
                'email' => env(
                    'CREATOR_EMAIL',
                    'creator@flipplay.test'
                ),
            ],
            [
                'name' => 'FlipPlay Creator',
                'password' => env(
                    'CREATOR_PASSWORD',
                    'Creator123!'
                ),
            ]
        );

        // Role ditetapkan oleh seeder, bukan oleh request register.
        $creator->forceFill([
            'role' => 'creator',
        ])->save();
    }
}
