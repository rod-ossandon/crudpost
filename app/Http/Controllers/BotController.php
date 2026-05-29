<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\PatagoniaSale;       // Importamos el modelo de ventas
use App\Models\PatagoniaWithdrawal; // Importamos el modelo de retiros
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Http;

class BotController extends Controller
{
    public function handle(Request $request)
    {
        // 1. Recibir datos de Telegram
        $update = $request->all();

        // Log para debug (opcional)
        Log::info('Telegram Update:', $update);

        if (isset($update['message']['text'])) {
            $chatId = $update['message']['chat']['id'];

            // --- 🔒 ZONA DE SEGURIDAD (BOT PRIVADO) ---
            // Aquí defines quién tiene llaves para entrar.
            $usuariosPermitidos = [
                8502103083, // ESTE ES TU ID (Lo sacamos de tus logs anteriores)
                // Si tienes un socio, agrega su ID aquí abajo:
                // 123456789,
            ];

            // Verificación: Si el ID NO está en la lista, adiós.
            if (!in_array($chatId, $usuariosPermitidos)) {
                $this->sendMessage($chatId, "⛔ Acceso denegado. No tienes permiso para operar la caja.");
                Log::warning("Intento de acceso no autorizado del ID: $chatId");
                return response('OK', 200); // Le decimos OK a Telegram para que no reintente
            }
            // --- FIN ZONA DE SEGURIDAD ---

            $text = strtolower(trim($update['message']['text']));

            try {
                // --- COMANDO 1: REGISTRAR VENTA (Ej: "Helado", "Helado 2", "Cassata") ---
                if (str_contains($text, 'helado') || str_contains($text, 'cassata')) {
                    $this->procesarVenta($chatId, $text);
                }
                // --- COMANDO 2: CONSULTAR CAJA (Ej: "Caja", "Total", "Saldo") ---
                elseif ($text === 'caja' || $text === 'total' || $text === 'saldo') {
                    $this->consultarCaja($chatId);
                }
                // --- COMANDO 3: REALIZAR RETIRO (Ej: "Retiro", "Cortar caja") ---
                elseif ($text === 'retiro' || $text === 'cortar' || $text === 'cerrar caja') {
                    $this->realizarRetiro($chatId);
                }
                // --- COMANDO DE AYUDA / DESCONOCIDO ---
                else {
                    $this->sendMessage($chatId, "Comandos disponibles:\n🍦 *Helado [cant]* (Ej: Helado 2)\n📦 *Cassata [cant]* (Ej: Cassata 1)\n💰 *Caja* (Ver total)\n✂️ *Retiro* (Cerrar caja)");
                }

            } catch (\Exception $e) {
                Log::error($e->getMessage());
                $this->sendMessage($chatId, "❌ Error interno: " . $e->getMessage());
            }
        }

        return response('OK', 200);
    }

    // --- LÓGICA DE VENTA ---
    private function procesarVenta($chatId, $text)
    {
        // 1. Detectar tipo
        $type = str_contains($text, 'helado') ? 'helado' : 'cassata';

        // 2. Detectar cantidad
        preg_match('/\d+/', $text, $matches);
        $quantity = isset($matches[0]) ? (int)$matches[0] : 1;
        if ($quantity < 1) $quantity = 1;

        // 3. Obtener precio (Usamos constantes del Modelo)
        // Asegúrate que en PatagoniaSale.php sean "public const"
        $unitPrice = match ($type) {
            'helado' => PatagoniaSale::PRICE_HELADO ?? 1750,
            'cassata' => PatagoniaSale::PRICE_CASSATA ?? 5500,
        };

        // 4. Guardar en Base de Datos
        PatagoniaSale::create([
            'type' => $type,
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'total_price' => $unitPrice * $quantity,
        ]);

        $totalVenta = number_format($unitPrice * $quantity, 0, ',', '.');
        $emoji = $type === 'helado' ? '🍦' : '📦';

        $this->sendMessage($chatId, "✅ Venta registrada:\n$emoji *{$quantity} x " . ucfirst($type) . "*\n💲 Total: $ {$totalVenta}");
    }

    // --- LÓGICA DE CONSULTA DE CAJA ---
    private function consultarCaja($chatId)
    {
        $pendingSales = PatagoniaSale::pending()->get();

        if ($pendingSales->isEmpty()) {
            $this->sendMessage($chatId, "💰 La caja está vacía ($0).");
            return;
        }

        $totalPlata = $pendingSales->sum('total_price');
        $cantHelados = $pendingSales->where('type', 'helado')->sum('quantity');
        $cantCassatas = $pendingSales->where('type', 'cassata')->sum('quantity');

        $msg = "💰 *ESTADO DE CAJA ACTUAL*\n\n";
        $msg .= "💵 Dinero: $" . number_format($totalPlata, 0, ',', '.') . "\n";
        $msg .= "🍦 Helados vendidos: $cantHelados\n";
        $msg .= "📦 Cassatas vendidas: $cantCassatas";

        $this->sendMessage($chatId, $msg);
    }

    // --- LÓGICA DE RETIRO (CORTE DE CAJA) ---
    private function realizarRetiro($chatId)
    {
        $pendingSales = PatagoniaSale::pending()->get();

        if ($pendingSales->isEmpty()) {
            $this->sendMessage($chatId, "⚠️ No hay dinero en caja para retirar.");
            return;
        }

        $totalAmount = $pendingSales->sum('total_price');
        $totalItems = $pendingSales->sum('quantity');

        // 1. Crear Retiro
        $withdrawal = PatagoniaWithdrawal::create([
            'total_amount' => $totalAmount,
            'total_items' => $totalItems,
            'notes' => 'Retiro vía Bot Telegram ' . now()->format('d/m H:i'),
        ]);

        // 2. Actualizar Ventas
        PatagoniaSale::pending()->update(['withdrawal_id' => $withdrawal->id]);

        $this->sendMessage($chatId, "✂️ *¡CAJA CERRADA Y RETIRADA!*\n\n💸 Se retiraron: $" . number_format($totalAmount, 0, ',', '.') . "\n🛒 Productos: $totalItems\n\nLa caja vuelve a $0.");
    }

    // --- FUNCIÓN DE ENVÍO ---
    private function sendMessage($chatId, $text)
    {
        // Tu token (Ya está puesto aquí)
        $token = '8580745018:AAFBVPolQ2wpKORdGK5gNCqg6gm5pbk86Jg';

        Http::post("https://api.telegram.org/bot{$token}/sendMessage", [
            'chat_id' => $chatId,
            'text' => $text,
            'parse_mode' => 'Markdown',
        ]);
    }
}
