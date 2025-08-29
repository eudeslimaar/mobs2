<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class VehicleCrudTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // roda as migrations no banco usado pelos testes
        $this->artisan('migrate');
    }

    public function test_full_vehicle_crud_flow(): void
    {
        // 1) cria usuário e faz login (Sanctum -> Bearer token)
        $user = User::factory()->create([
            'password' => bcrypt('secret123'),
        ]);

        $login = $this->postJson('/api/login', [
            'email'    => $user->email,
            'password' => 'secret123',
        ])->assertStatus(200)->assertJsonStructure(['access_token']);

        $token = $login->json('access_token');
        $auth  = ['Authorization' => "Bearer {$token}"];

        // 2) cria veículo
        $create = $this->withHeaders($auth)->postJson('/api/vehicles', [
            'plate'        => 'ABC-1234',
            'model'        => 'Civic',
            'manufacturer' => 'Honda',
            'year'         => 2020,
        ])->assertStatus(201)
          ->assertJsonFragment(['plate' => 'ABC-1234']);

        $vehicleId = $create->json('id');

        // 3) lista (deve conter o criado)
        $this->withHeaders($auth)->getJson('/api/vehicles')
            ->assertStatus(200)
            ->assertJsonFragment(['plate' => 'ABC-1234']);

        // 4) show
        $this->withHeaders($auth)->getJson("/api/vehicles/{$vehicleId}")
            ->assertStatus(200)
            ->assertJsonFragment(['id' => $vehicleId, 'plate' => 'ABC-1234']);

        // 5) update
        $this->withHeaders($auth)->putJson("/api/vehicles/{$vehicleId}", [
            'model' => 'Civic Touring',
        ])->assertStatus(200)
          ->assertJsonFragment(['model' => 'Civic Touring']);

        // 6) valida unicidade de placa no update/create
        $this->withHeaders($auth)->postJson('/api/vehicles', [
            'plate'        => 'XYZ-9876',
            'model'        => 'Corolla',
            'manufacturer' => 'Toyota',
            'year'         => 2021,
        ])->assertStatus(201);

        // tentar atualizar 1º veículo com placa já usada → 422
        $this->withHeaders($auth)->putJson("/api/vehicles/{$vehicleId}", [
            'plate' => 'XYZ-9876',
        ])->assertStatus(422);

        // 7) delete
        $this->withHeaders($auth)->deleteJson("/api/vehicles/{$vehicleId}")
            ->assertStatus(204);

        // 8) show após delete → 404
        $this->withHeaders($auth)->getJson("/api/vehicles/{$vehicleId}")
            ->assertStatus(404);
    }
}
