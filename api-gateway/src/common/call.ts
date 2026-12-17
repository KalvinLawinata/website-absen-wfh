import { HttpException, HttpStatus } from '@nestjs/common';
import { Observable, firstValueFrom } from 'rxjs';

// Mengirim pesan ke service lalu menunggu jawabannya.
// Error dari service (RpcException) diubah menjadi error HTTP agar frontend menerima
// status code dan pesan yang sama seperti di versi monolith (404, 409, dst).
export async function call<T = any>(obs: Observable<T>): Promise<T> {
  try {
    return await firstValueFrom(obs);
  } catch (e: any) {
    if (e?.statusCode) throw new HttpException(e.message, e.statusCode);
    if (e?.status === 'error') throw new HttpException(e.message || 'Terjadi kesalahan di service', 500);
    // tidak ada statusCode: umumnya service mati / tidak bisa dihubungi (ECONNREFUSED)
    throw new HttpException('Service sedang tidak tersedia, coba lagi nanti', HttpStatus.SERVICE_UNAVAILABLE);
  }
}
