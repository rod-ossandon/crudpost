<?php

namespace App\Http\Controllers;

use App\Models\PatagoniaSale;
use App\Models\PatagoniaWithdrawal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Carbon;

class PatagoniaController extends Controller
{
    public function index()
    {
        // 1. Obtener ventas PENDIENTES (Dinero en caja actualmente)
        $pendingSales = PatagoniaSale::pending()->get();

        $stats = [
            'helados' => [
                'count' => $pendingSales->where('type', 'helado')->sum('quantity'),
                'revenue' => $pendingSales->where('type', 'helado')->sum('total_price'),
            ],
            'cassatas' => [
                'count' => $pendingSales->where('type', 'cassata')->sum('quantity'),
                'revenue' => $pendingSales->where('type', 'cassata')->sum('total_price'),
            ],
            'total_revenue' => $pendingSales->sum('total_price'),
            'total_items_count' => $pendingSales->sum('quantity'), // Útil para validar
        ];

        // 2. Obtener historial de retiros (Lo que ya sacaste)
        $withdrawals = PatagoniaWithdrawal::latest()->take(5)->get();

        return Inertia::render('patagonia/index', [
            'stats' => $stats,
            'recentSales' => PatagoniaSale::latest()->take(5)->get(), // Muestra las últimas ventas generales
            'withdrawals' => $withdrawals, // Enviamos el historial de retiros
            'prices' => [
                'helado' => PatagoniaSale::PRICE_HELADO,
                'cassata' => PatagoniaSale::PRICE_CASSATA
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'type' => 'required|in:helado,cassata',
            'quantity' => 'required|integer|min:1',
        ]);

        // Determinar precio según el tipo
        $unitPrice = match ($validated['type']) {
            'helado' => PatagoniaSale::PRICE_HELADO,
            'cassata' => PatagoniaSale::PRICE_CASSATA,
        };

        PatagoniaSale::create([
            'type' => $validated['type'],
            'quantity' => $validated['quantity'],
            'unit_price' => $unitPrice,
            'total_price' => $unitPrice * $validated['quantity'],
        ]);

        return redirect()->back();
    }

    // Nueva función para realizar el retiro
    public function withdraw(Request $request)
    {
        // Obtener todas las ventas que no han sido retiradas
        $pendingSales = PatagoniaSale::pending()->get();

        if ($pendingSales->isEmpty()) {
            return back()->withErrors(['msg' => 'No hay dinero en caja para retirar.']);
        }

        $totalAmount = $pendingSales->sum('total_price');
        $totalItems = $pendingSales->sum('quantity');

        // 1. Crear el registro del Retiro
        $withdrawal = PatagoniaWithdrawal::create([
            'total_amount' => $totalAmount,
            'total_items' => $totalItems,
            'notes' => 'Retiro de caja del ' . now()->format('d/m/Y'),
        ]);

        // 2. Actualizar las ventas para vincularlas a este retiro (Esto resetea los contadores visuales)
        PatagoniaSale::pending()->update(['withdrawal_id' => $withdrawal->id]);

        return back(); // Al recargar, los stats estarán en 0
    }
}
