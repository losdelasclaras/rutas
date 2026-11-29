package es.losdelasclaras.rutas

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build

/** 29 nov 2026 (idea de Dani): al terminar de instalar una versión nueva, Android avisa a la app (MY_PACKAGE_REPLACED).
 *  Se intenta abrir la app sola; desde Android 10 eso no siempre se deja, así que además sale un aviso
 *  «✅ Andariega actualizada · Toca para abrirla» que abre la pantalla principal. */
class Actualizada : BroadcastReceiver() {
    override fun onReceive(c: Context, i: Intent?) {
        if (i?.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val abrir = c.packageManager.getLaunchIntentForPackage(c.packageName)?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) ?: return
        try {
            val nm = c.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel("actualizada", "App actualizada", NotificationManager.IMPORTANCE_HIGH))
            val pi = PendingIntent.getActivity(c, 7, abrir, PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= 23) PendingIntent.FLAG_IMMUTABLE else 0))
            val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(c, "actualizada") else @Suppress("DEPRECATION") Notification.Builder(c)
            val v = try { c.packageManager.getPackageInfo(c.packageName, 0).versionName } catch (e: Exception) { null }
            b.setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle("✅ Andariega actualizada" + (if (v != null) " ($v)" else ""))
                .setContentText("Toca para abrirla").setContentIntent(pi).setAutoCancel(true)
            if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(10 * 60 * 1000L)
            nm.notify(7, b.build())
        } catch (e: Exception) {}
        try { c.startActivity(abrir) } catch (e: Exception) {}
    }
}
