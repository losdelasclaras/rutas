package es.losdelasclaras.rutas

import android.Manifest
import android.annotation.SuppressLint
import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.net.Uri
import android.os.*
import android.provider.Settings
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.net.URLEncoder

/** Datos de la grabación: puntos en un archivo de texto (lat,lon,alt,ms por línea) y el estado en preferencias. */
object Grab {
    /* 9 nov 2026: aviso si te sales del track (más de 100 m). Modo guardado: "vs" vibrar y sonar (por defecto), "v" solo vibrar, "no" nada. */
    fun modoAviso(c: Context): String = prefs(c).getString("aviso_fuera", "vs") ?: "vs"
    /* 23 dic 2026 (José Vallina): a qué distancia avisa: 30, 50 (por defecto) o 100 m. Antes siempre 100 m. */
    fun distAviso(c: Context): Int { val d = prefs(c).getInt("aviso_dist", 50); return if (d == 30 || d == 50 || d == 100) d else 50 }
    fun avisar(c: Context, fuerte: Boolean) {
        val m = modoAviso(c); if (m == "no") return
        try { val v = c.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            val w = if (fuerte) longArrayOf(0, 500, 200, 500, 200, 500) else longArrayOf(0, 150, 120, 150)
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(w, -1)) else @Suppress("DEPRECATION") v.vibrate(w, -1) } catch (e: Exception) {}
        // el pitido por el canal de alarma: se oye aunque las notificaciones estén en silencio
        if (m == "vs" && fuerte) try { val tg = android.media.ToneGenerator(android.media.AudioManager.STREAM_ALARM, 90)
            tg.startTone(android.media.ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 1600)
            Handler(Looper.getMainLooper()).postDelayed({ try { tg.release() } catch (e: Exception) {} }, 2200) } catch (e: Exception) {}
    }
    /* 16 nov 2026: si vas en coche (más de 25 km/h seguidos 90 s y 800 m), pausa la grabación y quita ese tramo. Se puede apagar (bici). */
    fun cocheOn(c: Context): Boolean = prefs(c).getBoolean("coche", true)
    fun archivo(c: Context) = File(c.filesDir, "grabacion.txt")
    /** 6 dic 2026 (PRUEBA del barómetro): «ms,altura del barómetro» en un archivo APARTE; el GPX y el recorrido no cambian. */
    fun baro(c: Context) = File(c.filesDir, "baro.txt")
    fun ultima(c: Context) = File(c.filesDir, "ultima.txt")
    fun prefs(c: Context) = c.getSharedPreferences("grabar", Context.MODE_PRIVATE)
    fun leer(f: File): List<DoubleArray> = if (!f.exists()) emptyList() else f.readLines().mapNotNull { l ->
        val v = l.split(","); if (v.size < 4) null else {
            val la = v[0].toDoubleOrNull(); val lo = v[1].toDoubleOrNull(); val al = v[2].toDoubleOrNull() ?: Double.NaN; val t = v[3].toDoubleOrNull() ?: 0.0
            if (la == null || lo == null) null else doubleArrayOf(la, lo, al, t) } }
    /** Enlace de la app con el track (…/rutas/#t=<polilínea>!<nombre>), como «Abrir con». */
    fun enlace(pts: List<DoubleArray>, nombre: String): String? {
        if (pts.size < 2) return null
        val s = Poli.simplificar(pts.map { doubleArrayOf(it[0], it[1]) }, 5.0)
        return "https://losdelasclaras.github.io/rutas/?g=" + System.currentTimeMillis() + "#t=" + URLEncoder.encode(Poli.polilinea(s), "UTF-8") + "!" +
            URLEncoder.encode(nombre.take(80), "UTF-8").replace("+", "%20")
    }
}

/** Puntos guardados con 📍 en la pantalla de grabar: [nombre, lat, lon, alt, ms] en puntos.json (van en el GPX y a Mis puntos). */
object Puntos {
    private fun f(c: Context) = File(c.filesDir, "puntos.json")
    fun leer(c: Context): JSONArray = try { JSONArray(f(c).readText()) } catch (e: Exception) { JSONArray() }
    fun poner(c: Context, a: JSONArray) { f(c).writeText(a.toString()) }
    fun borrar(c: Context) { f(c).delete() }
}

/** Copia en Descargas › Andariega (GPX), para no perder nunca un recorrido. */
fun guardarGpx(c: Context, pts: List<DoubleArray>, nombre: String, wps: JSONArray = JSONArray()): Pair<String, Uri>? {
    if (pts.size < 2) return null
    fun x(s: String) = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")
    val iso = java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", java.util.Locale.US).apply { timeZone = java.util.TimeZone.getTimeZone("UTC") }
    val sb = StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<gpx version=\"1.1\" creator=\"Los de las Claras\" xmlns=\"http://www.topografix.com/GPX/1/1\">\n")
    for (i in 0 until wps.length()) { val w = wps.optJSONArray(i) ?: continue
        sb.append("<wpt lat=\"${w.optDouble(1)}\" lon=\"${w.optDouble(2)}\">"); if (!w.isNull(3) && !w.optDouble(3).isNaN()) sb.append("<ele>${Math.round(w.optDouble(3))}</ele>")
        sb.append("<name>${x(w.optString(0, "Punto"))}</name>"); val nt = w.optString(6, ""); if (nt.isNotEmpty()) sb.append("<desc>${x(nt)}</desc>"); sb.append("</wpt>\n") }
    sb.append("<trk><name>${x(nombre)}</name><trkseg>\n")
    for (q in pts) { sb.append("<trkpt lat=\"${q[0]}\" lon=\"${q[1]}\">"); if (!q[2].isNaN()) sb.append("<ele>${Math.round(q[2])}</ele>"); if (q[3] > 0) sb.append("<time>${iso.format(java.util.Date(q[3].toLong()))}</time>"); sb.append("</trkpt>\n") }
    sb.append("</trkseg></trk>\n</gpx>\n")
    val arch = nombre.replace(Regex("[^\\p{L}\\p{N} _-]"), "").trim().replace(Regex("\\s+"), "-").ifEmpty { "recorrido" } + ".gpx"
    return guardarEnAndariega(c, arch, sb.toString())
}

/** 9 dic 2026: todos los GPX y KML (lo que grabas y lo que descargas desde la app) van a Descargas › Andariega
 *  (antes, lo grabado iba a Descargas › Los de las Claras y lo descargado, suelto en Descargas). */
fun guardarEnAndariega(c: Context, arch: String, txt: String): Pair<String, Uri>? {
    val mime = if (arch.endsWith(".kml", true)) "application/vnd.google-earth.kml+xml" else "application/gpx+xml"
    return try {
        if (Build.VERSION.SDK_INT >= 29) {
            val v = android.content.ContentValues().apply {
                put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, arch)
                put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime)
                put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Download/Andariega") }
            val u = c.contentResolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v) ?: return null
            c.contentResolver.openOutputStream(u)?.use { it.write(txt.toByteArray()) }; Pair("Descargas › Andariega › $arch", u)
        } else {
            val d = File(c.getExternalFilesDir(android.os.Environment.DIRECTORY_DOWNLOADS), arch); d.writeText(txt)
            Pair(d.absolutePath, androidx.core.content.FileProvider.getUriForFile(c, "es.losdelasclaras.rutas.fileprovider", d)) }
    } catch (e: Exception) { null }
}

/** Buzón en Firestore (buzon/{código}): la grabadora deja ahí el recorrido y la web lo recoge y lo guarda en Mis tracks. */
object Buzon {
    private const val URL0 = "https://firestore.googleapis.com/v1/projects/losdelasclaras-rutas/databases/(default)/documents/buzon/"
    private const val KEY = "AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I"
    private fun pend(c: Context) = File(c.filesDir, "pendientes.json")
    private fun pedir(url: String, metodo: String, cuerpo: String?): Pair<Int, String> {
        val k = java.net.URL(url).openConnection() as java.net.HttpURLConnection
        k.connectTimeout = 15000; k.readTimeout = 20000
        if (metodo == "PATCH") { k.requestMethod = "POST"; k.setRequestProperty("X-HTTP-Method-Override", "PATCH") } else k.requestMethod = metodo
        if (cuerpo != null) { k.doOutput = true; k.setRequestProperty("Content-Type", "application/json; charset=utf-8"); k.outputStream.use { it.write(cuerpo.toByteArray()) } }
        val code = k.responseCode
        val txt = try { (if (code < 400) k.inputStream else k.errorStream)?.bufferedReader()?.readText() ?: "" } catch (e: Exception) { "" }
        k.disconnect(); return Pair(code, txt)
    }
    /** Añade los recorridos al buzón (lee lo que haya y lo junta). */
    private fun subir(b: String, nuevos: JSONArray): Boolean {
        val url = URL0 + b + "?key=" + KEY
        val (c0, t0) = pedir(url, "GET", null)
        val todos = JSONArray()
        if (c0 == 200) try { val prev = JSONArray(JSONObject(t0).getJSONObject("fields").getJSONObject("j").getString("stringValue")); for (i in 0 until prev.length()) todos.put(prev.get(i)) } catch (e: Exception) {}
        else if (c0 != 404) return false
        // 13 dic 2026: cada foto de un punto va en su propio documento (buzon/<código>f<hora><n>) y el punto se queda con «@id».
        // Antes iban todas dentro del recorrido y, si pasaba de 0,9 MB, se quitaban TODAS (a Dani no le llegó ninguna).
        for (i in 0 until nuevos.length()) { val w = nuevos.optJSONObject(i)?.optJSONArray("w") ?: continue
            for (k in 0 until w.length()) { val q = w.optJSONArray(k) ?: continue
                val fo = if (q.length() > 7) q.optString(7) else ""
                if (!fo.startsWith("data:image")) continue
                val id = b + "f" + q.optLong(4, System.currentTimeMillis()) + k
                val cf = JSONObject().put("fields", JSONObject().put("j", JSONObject().put("stringValue", fo))
                    .put("t", JSONObject().put("integerValue", System.currentTimeMillis().toString()))).toString()
                if (pedir(URL0 + id + "?key=" + KEY, "PATCH", cf).first != 200) return false   // sin cobertura: se reintenta todo luego
                q.put(7, "@" + id) } }
        for (i in 0 until nuevos.length()) todos.put(nuevos.get(i))
        var i0 = 0
        while (todos.toString().length > 900_000 && i0 < todos.length()) {
            val it = todos.optJSONObject(i0); val w = it?.optJSONArray("w")
            if (w != null) for (k in 0 until w.length()) { val q = w.optJSONArray(k); if (q != null && q.length() > 7 && q.optString(7).isNotEmpty()) q.put(7, "") }
            i0++ }
        val cuerpo = JSONObject().put("fields", JSONObject().put("j", JSONObject().put("stringValue", todos.toString()))
            .put("t", JSONObject().put("integerValue", System.currentTimeMillis().toString()))).toString()
        return pedir(url, "PATCH", cuerpo).first == 200
    }
    /** 19 nov 2026: grabaciones (con recorrido) que aún esperan a pasar a la app, para avisar en Mis cosas. */
    fun cuantos(c: Context): Int = try { val l = JSONArray(pend(c).readText()); var k = 0
        for (i in 0 until l.length()) if ((l.optJSONObject(i)?.optJSONArray("p")?.length() ?: 0) >= 2) k++; k } catch (e: Exception) { 0 }
    fun enviar(c: Context, pts: List<DoubleArray>, nombre: String, fin: (Boolean) -> Unit) = enviar(c, pts, nombre, JSONArray(), fin)
    fun enviar(c: Context, pts: List<DoubleArray>, nombre: String, wps: JSONArray, fin: (Boolean) -> Unit) {
        val a = JSONArray(); for (q in pts) a.put(JSONArray().put(q[0]).put(q[1]).put(q[3].toLong()).put(if (q[2].isNaN()) JSONObject.NULL else Math.round(q[2])))   // [lat, lon, ms, altura GPS]
        val item = JSONObject().put("n", nombre).put("t0", if (pts.isNotEmpty()) pts[0][3].toLong() else System.currentTimeMillis()).put("p", a)
        if (wps.length() > 0) item.put("w", wps)
        try { if (pts.size >= 2) { val t0 = pts[0][3]; val t1 = pts[pts.size - 1][3]; val ba = JSONArray()
            for (ln in Grab.baro(c).readLines()) { val v = ln.split(","); if (v.size < 2) continue; val t = v[0].toDoubleOrNull() ?: continue; val h = v[1].toDoubleOrNull() ?: continue
                if (t >= t0 - 1000 && t <= t1 + 1000) ba.put(JSONArray().put(t.toLong()).put(h)) }
            if (ba.length() >= 2) item.put("ba", ba) } } catch (e: Exception) {}   // 6 dic 2026: PRUEBA del barómetro
        // primero a la lista de pendientes (por si no hay cobertura) y luego se intenta mandar todo
        synchronized(this) { val l = try { JSONArray(pend(c).readText()) } catch (e: Exception) { JSONArray() }; l.put(item); pend(c).writeText(l.toString()) }
        Thread { fin(mandar(c)) }.start()
    }
    @Synchronized private fun mandar(c: Context): Boolean {
        val b = c.getSharedPreferences("buzon", Context.MODE_PRIVATE).getString("b", null) ?: return false
        val f = pend(c); if (!f.exists()) return true
        val l = try { JSONArray(f.readText()) } catch (e: Exception) { return true }
        if (l.length() == 0) return true
        return try { if (subir(b, l)) { f.delete(); true } else false } catch (e: Exception) { false }
    }
    fun reintentar(c: Context) { if (pend(c).exists()) Thread { mandar(c) }.start() }
}

/** 12 dic 2026 (PRUEBA · idea de Rocío): «📡 Compartir en directo» mientras se graba.
 *  La posición (el recorrido hecho, aclarado a un punto cada ~25 m) se manda cada 5 minutos (cada 15 con menos del 20 % de batería)
 *  a buzon/d<código> de Firestore, el mismo sitio que usa el buzón de las grabaciones. Quien tiene el enlace
 *  (…/rutas/directo.html#d<código>) lo ve en un mapa. Sin cobertura no se manda nada: en el siguiente intento va todo.
 *  Al terminar se manda «fin»; a los 2 días el propio móvil borra el documento. Apunta la batería al empezar (b0) y la de cada envío. */
object Directo {
    private const val URL0 = "https://firestore.googleapis.com/v1/projects/losdelasclaras-rutas/databases/(default)/documents/buzon/"
    private const val KEY = "AIzaSyBzYlxsZhJVPJpCk0_EgxaplD7zWMOOg1I"
    fun codigo(c: Context): String? = Grab.prefs(c).getString("dir", null)
    fun enlace(cod: String) = "https://losdelasclaras.github.io/rutas/directo.html#$cod"
    fun bateria(c: Context): Int = try { (c.getSystemService(Context.BATTERY_SERVICE) as BatteryManager).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) } catch (e: Exception) { -1 }
    fun empezar(c: Context): String {
        val ab = "abcdefghijkmnpqrstuvwxyz23456789"; val r = java.security.SecureRandom()
        val cod = "d" + (1..11).map { ab[r.nextInt(ab.length)] }.joinToString("")
        Grab.prefs(c).edit().remove("dirFix").putString("dir", cod).putLong("dirUlt", 0).putLong("dirOk", 0).putInt("dirB0", bateria(c)).apply()
        mandar(c, false); return cod
    }
    fun parar(c: Context) {
        val cod = codigo(c) ?: return; mandar(c, true)
        val p = Grab.prefs(c); val v = try { JSONArray(p.getString("dirViejos", "[]")) } catch (e: Exception) { JSONArray() }
        v.put(JSONArray().put(cod).put(System.currentTimeMillis()))
        p.edit().remove("dir").putString("dirViejos", v.toString()).apply()
    }
    /** 13 dic 2026: la última posición que da el GPS (aunque no se guarde en el recorrido) */
    fun fix(c: Context, l: android.location.Location) { codigo(c) ?: return
        Grab.prefs(c).edit().putString("dirFix", "${l.latitude},${l.longitude},${l.time}").apply() }
    /** 14 dic 2026: vuelven los datos; si el último envío falló (sin cobertura), se manda ya */
    fun hayRed(c: Context) { val p = Grab.prefs(c); codigo(c) ?: return
        val ult = p.getLong("dirUlt", 0)
        if (ult > 0 && p.getLong("dirOk", 0) < ult && System.currentTimeMillis() - ult > 15000) mandar(c, false) }
    /** desde el servicio, con cada posición del GPS: ¿toca mandar? (si aún no se había mandado ninguna posición, en cuanto la haya) */
    fun tick(c: Context) {
        val p = Grab.prefs(c); codigo(c) ?: return
        val b = bateria(c); val iv = if (b in 0..19) 15 * 60000L else 5 * 60000L
        val desde = System.currentTimeMillis() - p.getLong("dirUlt", 0)
        if (desde >= iv || (p.getBoolean("dirVacio", false) && desde >= 20000)) mandar(c, false)
    }
    private fun aclarar(l: List<DoubleArray>, m: Double): List<DoubleArray> {
        val o = ArrayList<DoubleArray>(); var u: DoubleArray? = null
        for (q in l) { val a = u; if (a == null) { o.add(q); u = q; continue }
            val k = Math.cos(Math.toRadians(q[0])) * 111320.0; val dx = (q[1] - a[1]) * k; val dy = (q[0] - a[0]) * 110540.0
            if (dx * dx + dy * dy >= m * m) { o.add(q); u = q } }
        if (l.isNotEmpty() && o.last() !== l.last()) o.add(l.last()); return o
    }
    fun mandar(c: Context, fin: Boolean) {
        val cod = codigo(c) ?: return; val p = Grab.prefs(c); val ahora = System.currentTimeMillis()
        p.edit().putLong("dirUlt", ahora).apply()
        val todos = Grab.leer(Grab.archivo(c)); var m = 25.0; var pts = aclarar(todos, m)
        while (pts.size > 2500) { m *= 1.6; pts = aclarar(todos, m) }
        if (pts.isEmpty()) try { val v = (p.getString("dirFix", "") ?: "").split(",")
            if (v.size == 3) pts = listOf(doubleArrayOf(v[0].toDouble(), v[1].toDouble(), Double.NaN, v[2].toDouble())) } catch (e: Exception) {}
        p.edit().putBoolean("dirVacio", pts.isEmpty()).apply()
        val a = JSONArray(); for (q in pts) a.put(JSONArray().put(Math.round(q[0] * 1e5) / 1e5).put(Math.round(q[1] * 1e5) / 1e5).put((q[3] / 1000).toLong()))
        val j = JSONObject().put("v", 1).put("p", a).put("b", bateria(c)).put("b0", p.getInt("dirB0", -1)).put("ts", ahora / 1000)
            .put("t0", p.getLong("t0", 0) / 1000).put("fin", fin).put("pz", p.getLong("pz", 0) != 0L)
        try { val sg = JSONObject(p.getString("seguir", "") ?: ""); j.put("sn", sg.optString("n", ""))
            val t = sg.getJSONArray("t"); val l = ArrayList<DoubleArray>(); for (i in 0 until t.length()) { val q = t.getJSONArray(i); l.add(doubleArrayOf(q.getDouble(0), q.getDouble(1))) }
            val s = aclarar(l, 40.0); val sa = JSONArray(); for (q in s) sa.put(JSONArray().put(Math.round(q[0] * 1e5) / 1e5).put(Math.round(q[1] * 1e5) / 1e5)); j.put("sg", sa) } catch (e: Exception) {}
        val cuerpo = JSONObject().put("fields", JSONObject().put("j", JSONObject().put("stringValue", j.toString()))
            .put("t", JSONObject().put("integerValue", ahora.toString()))).toString()
        Thread { try { val k = java.net.URL(URL0 + cod + "?key=" + KEY).openConnection() as java.net.HttpURLConnection
            k.connectTimeout = 15000; k.readTimeout = 20000; k.requestMethod = "POST"; k.setRequestProperty("X-HTTP-Method-Override", "PATCH")
            k.doOutput = true; k.setRequestProperty("Content-Type", "application/json; charset=utf-8"); k.outputStream.use { it.write(cuerpo.toByteArray()) }
            if (k.responseCode == 200) p.edit().putLong("dirOk", System.currentTimeMillis()).apply(); k.disconnect() } catch (e: Exception) {} }.start()
    }
    /** los directos terminados hace más de 2 días se borran (los datos no se quedan en la nube) */
    fun limpiar(c: Context) {
        val p = Grab.prefs(c); val v = try { JSONArray(p.getString("dirViejos", "[]")) } catch (e: Exception) { return }; if (v.length() == 0) return
        Thread { val queda = JSONArray()
            for (i in 0 until v.length()) { val e = v.optJSONArray(i) ?: continue
                if (System.currentTimeMillis() - e.optLong(1) < 2 * 86400000L) { queda.put(e); continue }
                try { val k = java.net.URL(URL0 + e.optString(0) + "?key=" + KEY).openConnection() as java.net.HttpURLConnection
                    k.connectTimeout = 15000; k.requestMethod = "DELETE"; val rc = k.responseCode; k.disconnect(); if (rc != 200 && rc != 404) queda.put(e) } catch (x: Exception) { queda.put(e) } }
            p.edit().putString("dirViejos", queda.toString()).apply() }.start()
    }
}

/** Servicio en primer plano: sigue grabando con la pantalla apagada (con la notificación «Grabando tu recorrido»). */
class GrabarService : Service(), LocationListener {
    /** 6 dic 2026: para saber si el GPS de la grabación está en marcha (al instalar un APK nuevo Android lo cierra) */
    companion object { @Volatile var vivo = false }
    // 14 dic 2026: 📡 en cuanto vuelven los datos (p. ej. un rato de cobertura en una cumbre), se manda el directo sin esperar a los 5 min
    private var redCb: android.net.ConnectivityManager.NetworkCallback? = null
    override fun onCreate() { super.onCreate(); vivo = true
        if (Build.VERSION.SDK_INT >= 24) try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager
            val cb = object : android.net.ConnectivityManager.NetworkCallback() {
                override fun onCapabilitiesChanged(n: android.net.Network, k: android.net.NetworkCapabilities) {
                    if (k.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)) try { Directo.hayRed(this@GrabarService) } catch (e: Exception) {} } }
            cm.registerDefaultNetworkCallback(cb); redCb = cb } catch (e: Exception) {} }
    private var lm: LocationManager? = null
    private var ultimo: Location? = null
    /* 9 nov 2026: aviso fuera del track aquí, en el servicio, para que funcione con la pantalla apagada */
    private var segCache = ""; private var segPts: List<DoubleArray> = emptyList()
    private var fuera = 0; private var avisado = false; private var ultAviso = 0L
    private fun puntosSeguir(): List<DoubleArray> {
        val p = Grab.prefs(this); val k = (p.getString("seguir", "") ?: "") + "|" + (p.getString("seguir2", "") ?: "")
        if (k == segCache) return segPts
        segCache = k; val out = ArrayList<DoubleArray>()
        for (j in listOf(p.getString("seguir", ""), p.getString("seguir2", ""))) try {
            val a = JSONObject(j ?: "").getJSONArray("t"); var prev: DoubleArray? = null
            for (i in 0 until a.length()) { val q = a.getJSONArray(i); val x = doubleArrayOf(q.getDouble(0), q.getDouble(1))
                if (prev != null) out.add(doubleArrayOf(prev[0], prev[1], x[0], x[1])); prev = x } } catch (e: Exception) {}
        segPts = out; return out
    }
    /** distancia en metros de un punto a un tramo (proyección plana local, de sobra para estas distancias) */
    private fun aTramo(la: Double, lo: Double, s: DoubleArray): Double {
        val k = Math.cos(Math.toRadians(la)) * 111320.0; val m = 110540.0
        val ax = (s[1] - lo) * k; val ay = (s[0] - la) * m; val bx = (s[3] - lo) * k; val by = (s[2] - la) * m
        val dx = bx - ax; val dy = by - ay; val l2 = dx * dx + dy * dy
        val t = if (l2 > 0) Math.max(0.0, Math.min(1.0, -(ax * dx + ay * dy) / l2)) else 0.0
        val px = ax + t * dx; val py = ay + t * dy; return Math.sqrt(px * px + py * py)
    }
    private fun mirarTrack(l: Location) {
        val ts = puntosSeguir(); if (ts.isEmpty()) { fuera = 0; avisado = false; return }
        var d = Double.MAX_VALUE; for (s in ts) { val x = aTramo(l.latitude, l.longitude, s); if (x < d) d = x }
        val ahora = System.currentTimeMillis()
        // 23 dic 2026: a la distancia elegida (30/50/100 m); vuelves a estar en el track a 7/10 de ella.
        // Con el GPS poco preciso (más de 8/10 de la distancia, mínimo 25 m) no cuenta para salirte
        val dist = Grab.distAviso(this); val impreciso = l.hasAccuracy() && l.accuracy > Math.max(25f, dist * 0.8f)
        if (d > dist && d <= 3000) { if (impreciso) return; fuera++
            // aviso al salir (2 posiciones seguidas fuera) y, si sigues fuera, otra vez cada 3 minutos
            if (fuera >= 2 && (!avisado || ahora - ultAviso > 180000)) { avisado = true; ultAviso = ahora; Grab.avisar(this, true)
                notificar("⚠️ Te has salido del track (a ${Math.round(d)} m)") } }
        else if (d <= dist * 0.7) { if (avisado) { Grab.avisar(this, false); notificar("✓ De vuelta en el track") }
            fuera = 0; avisado = false }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            "parar" -> { try { Directo.parar(this) } catch (e: Exception) {}; quitar(); if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE) else @Suppress("DEPRECATION") stopForeground(true); stopSelf(); return START_NOT_STICKY }
            "pausa" -> { quitar(); rapCero(); notificar("En pausa"); return START_STICKY }
            else -> { rapCero(); ultimo = null; notificar(if (Directo.codigo(this) != null) "Grabando tu recorrido · 📡 compartiendo en directo" else "Grabando tu recorrido"); pedir() }
        }
        return START_STICKY
    }

    private fun notificar(txt: String) {
        val nm = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= 26) nm.createNotificationChannel(NotificationChannel("grabar", "Grabar recorrido", NotificationManager.IMPORTANCE_LOW))
        val pi = PendingIntent.getActivity(this, 0, Intent(this, GrabarActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        @Suppress("DEPRECATION")
        val b = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, "grabar") else Notification.Builder(this)
        val n = b.setContentTitle("Andariega").setContentText(txt).setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setOngoing(true).setContentIntent(pi).build()
        if (Build.VERSION.SDK_INT >= 29) startForeground(7, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION) else startForeground(7, n)
    }

    @SuppressLint("MissingPermission")
    private fun pedir() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) return
        val m = getSystemService(LOCATION_SERVICE) as LocationManager; lm = m
        try { m.removeUpdates(this) } catch (e: Exception) {}
        try { m.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000L, 4f, this, Looper.getMainLooper()) } catch (e: Exception) {}
        baroOff(); baroOn(); despierto(true); ultFix = System.currentTimeMillis(); vigia.removeCallbacks(mirarGps); vigia.postDelayed(mirarGps, 30000)
    }
    private fun quitar() { try { lm?.removeUpdates(this) } catch (e: Exception) {}; baroOff(); despierto(false); vigia.removeCallbacks(mirarGps) }
    /* 25 dic 2026 (tramo en línea recta de Ángel): con la pantalla apagada, algunos móviles (Xiaomi, Samsung…) duermen el
       procesador o paran el GPS. 1) Se mantiene despierto el procesador mientras se graba (no la pantalla).
       2) Vigía: si en 60 s no llega ninguna posición, se vuelve a pedir el GPS. */
    private var wl: PowerManager.WakeLock? = null
    private fun despierto(si: Boolean) { try {
        if (si) { if (wl?.isHeld != true) { wl = (getSystemService(POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "andariega:grabar").apply { setReferenceCounted(false); acquire(12 * 3600 * 1000L) } } }
        else { wl?.let { if (it.isHeld) it.release() }; wl = null } } catch (e: Exception) {} }
    @Volatile private var ultFix = 0L; private var ultGuardado = 0L
    private val vigia = android.os.Handler(Looper.getMainLooper())
    private val mirarGps: Runnable = object : Runnable { @SuppressLint("MissingPermission") override fun run() {
        if (System.currentTimeMillis() - ultFix > 60000 && Grab.prefs(this@GrabarService).getLong("pz", 0) == 0L) {
            val m = lm; if (m != null) { try { m.removeUpdates(this@GrabarService) } catch (e: Exception) {}
                try { m.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000L, 4f, this@GrabarService, Looper.getMainLooper()) } catch (e: Exception) {} }
            ultFix = System.currentTimeMillis() }
        vigia.postDelayed(this, 30000) } }
    /* 6 dic 2026 (PRUEBA): altura del barómetro, suavizada; solo se apunta junto a cada punto del GPS, en baro.txt */
    private var sm: android.hardware.SensorManager? = null; @Volatile private var baroAlt = Double.NaN
    private val baroL = object : android.hardware.SensorEventListener {
        override fun onSensorChanged(e: android.hardware.SensorEvent) { try { val h = android.hardware.SensorManager.getAltitude(android.hardware.SensorManager.PRESSURE_STANDARD_ATMOSPHERE, e.values[0]).toDouble()
            if (h.isFinite()) baroAlt = if (baroAlt.isNaN()) h else baroAlt * 0.8 + h * 0.2 } catch (x: Exception) {} }
        override fun onAccuracyChanged(s: android.hardware.Sensor?, a: Int) {} }
    private fun baroOn() { try { val m = getSystemService(SENSOR_SERVICE) as android.hardware.SensorManager; val sn = m.getDefaultSensor(android.hardware.Sensor.TYPE_PRESSURE) ?: return
        sm = m; m.registerListener(baroL, sn, 1_000_000) } catch (e: Exception) {} }
    private fun baroOff() { try { sm?.unregisterListener(baroL) } catch (e: Exception) {}; sm = null; baroAlt = Double.NaN }

    /* 16 nov 2026: ¿vas en coche? Tramo rápido: desde que pasas de 25 km/h; se corta si vas despacio más de 45 s seguidos
       (un semáforo o un atasco corto no lo cortan). Si dura 90 s y 800 m: pausa y se quita del archivo desde donde empezó. */
    private var rapIni = 0L; private var rapOff = -1L; private var rapD = 0.0; private var lentoDesde = 0L; private var rapPrev: Location? = null
    private fun rapCero() { rapIni = 0L; rapOff = -1L; rapD = 0.0; lentoDesde = 0L; rapPrev = null }
    private fun mirarCoche(l: Location, f: File) {
        if (!Grab.cocheOn(this)) { rapCero(); return }
        val pv = rapPrev
        val v = if (l.hasSpeed() && l.speed > 0f) l.speed.toDouble()
                else if (pv != null && l.time > pv.time) pv.distanceTo(l) / ((l.time - pv.time) / 1000.0) else 0.0
        if (v >= 7.0 && v < 70.0) {   // de 25 a 250 km/h (más es un salto del GPS)
            if (rapIni == 0L) { rapIni = l.time; rapD = 0.0 }   // rapOff: tamaño del archivo antes de este punto
            else if (pv != null) rapD += pv.distanceTo(l)
            lentoDesde = 0L
        } else if (rapIni != 0L) {
            if (pv != null) rapD += pv.distanceTo(l)
            if (v < 5.0) { if (lentoDesde == 0L) lentoDesde = l.time else if (l.time - lentoDesde > 45000) rapCero() }
        }
        rapPrev = l
        if (rapIni != 0L && l.time - rapIni >= 90000 && rapD >= 800) {
            val off = rapOff; val desde = rapIni; rapCero()
            try { java.io.RandomAccessFile(f, "rw").use { if (off >= 0 && off <= it.length()) it.setLength(off) } } catch (e: Exception) {}
            val p = Grab.prefs(this)
            p.edit().putLong("pz", Math.min(desde, System.currentTimeMillis())).putLong("corte", System.currentTimeMillis()).putLong("coche_ms", System.currentTimeMillis()).apply()
            ultimo = null; quitar(); Grab.avisar(this, false)
            notificar("🚗 Parece que vas en coche: he pausado la grabación y he quitado el tramo en coche")
        }
    }

    override fun onLocationChanged(l: Location) {
        // 13 dic 2026: 📡 el directo se manda con cualquier posición que llegue (antes solo con puntos guardados: parado, en casa
        // o con poca precisión no salía nada y quien seguía no veía ninguna posición)
        try { Directo.fix(this, l); Directo.tick(this) } catch (e: Exception) {}
        ultFix = System.currentTimeMillis()
        // 25 dic 2026: bajo árboles o junto a un acantilado la precisión puede pasar de 40 m durante minutos y antes no se
        // guardaba nada (al volver, una línea recta). Ahora, si llevamos 30 s sin guardar, valen posiciones de hasta 80 m.
        if (l.hasAccuracy() && l.accuracy > 40f && (l.accuracy > 80f || System.currentTimeMillis() - ultGuardado < 30000)) return
        if (Grab.prefs(this).getLong("pz", 0) != 0L) return
        val u = ultimo
        if (u != null && u.distanceTo(l) < 5f) return
        ultimo = l; ultGuardado = System.currentTimeMillis()
        val alt = if (l.hasAltitude()) Math.round(l.altitude).toString() else ""
        val fa = Grab.archivo(this); val antes = fa.length()
        fa.appendText("${"%.6f".format(java.util.Locale.US, l.latitude)},${"%.6f".format(java.util.Locale.US, l.longitude)},$alt,${l.time}\n")
        try { mirarTrack(l) } catch (e: Exception) {}
        try { val b = baroAlt; if (!b.isNaN()) Grab.baro(this).appendText("${l.time},${"%.1f".format(java.util.Locale.US, b)}\n") } catch (e: Exception) {}
        try { if (rapIni == 0L) rapOff = antes; mirarCoche(l, fa) } catch (e: Exception) {}
    }
    @Deprecated("") override fun onStatusChanged(p: String?, s: Int, e: Bundle?) {}
    override fun onProviderEnabled(p: String) {}
    override fun onProviderDisabled(p: String) {}
    override fun onDestroy() { vivo = false; quitar(); vigia.removeCallbacksAndMessages(null)
        try { redCb?.let { (getSystemService(Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager).unregisterNetworkCallback(it) } } catch (e: Exception) {}
        super.onDestroy() }
}

/**
 * Pantalla de grabar y seguir (assets/grabar.html, a pantalla completa con el mapa).
 * La posición la da Android directamente (GPS y red del móvil), así que aquí siempre funciona aunque dentro de la web no llegue.
 * Los trozos del mapa topográfico se guardan en el móvil (files/teselas) y se ven sin cobertura.
 */
class GrabarActivity : Activity(), LocationListener, android.hardware.SensorEventListener {
    private var fotoCb: android.webkit.ValueCallback<Array<Uri>>? = null
    private var fotoCam: Uri? = null
    private var fotoFile: File? = null
    /** 7 dic 2026: copia de la foto en Imágenes › Andariega (Android 10 o más; antes haría falta otro permiso). Si falla, no pasa nada. */
    private fun aGaleria(f: File) {
        if (Build.VERSION.SDK_INT < 29) return
        Thread { try {
            val nom = "Andariega_" + java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.US).format(java.util.Date()) + ".jpg"
            val v = android.content.ContentValues().apply {
                put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, nom)
                put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
                put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/Andariega")
                put(android.provider.MediaStore.MediaColumns.IS_PENDING, 1) }
            val u = contentResolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v) ?: return@Thread
            contentResolver.openOutputStream(u)?.use { o -> f.inputStream().use { it.copyTo(o) } }
            v.clear(); v.put(android.provider.MediaStore.MediaColumns.IS_PENDING, 0); contentResolver.update(u, v, null, null)
        } catch (e: Exception) {} }.start()
    }
    @Deprecated("Deprecated in Java")
    override fun onActivityResult(rq: Int, rs: Int, data: Intent?) {
        if (rq == 77) { val cb = fotoCb; fotoCb = null
            val cam = fotoFile?.takeIf { it.exists() && it.length() > 0 }?.let { fotoCam }
            val u: Uri? = if (rs != RESULT_OK) null else (data?.data ?: cam)
            // 7 dic 2026: la foto hecha con la cámara se guarda TAMBIÉN en la galería, a tamaño completo, en el álbum «Andariega»
            if (rs == RESULT_OK && data?.data == null && cam != null) fotoFile?.let { aGaleria(it) }
            cb?.onReceiveValue(if (u != null) arrayOf(u) else null); return }
        @Suppress("DEPRECATION") super.onActivityResult(rq, rs, data)
    }
    private lateinit var web: WebView
    private var empezarTrasPermiso = false
    private var lm: LocationManager? = null
    private var ultGps = 0L
    private val teselas by lazy { File(filesDir, "teselas").apply { mkdirs() } }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        try { Directo.limpiar(this) } catch (e: Exception) {}
        web = WebView(this)
        web.settings.javaScriptEnabled = true; web.settings.domStorageEnabled = true
        web.webViewClient = object : WebViewClient() {
            // al terminar de cargar la página, se le manda ya la última posición conocida (antes se perdía si llegaba antes de cargar)
            override fun onPageFinished(v: WebView?, u: String?) { super.onPageFinished(v, u); mirar() }
            override fun shouldInterceptRequest(v: WebView?, r: WebResourceRequest?): WebResourceResponse? {
                val u = r?.url?.toString() ?: return null
                val k = teselaDe(u) ?: return null
                val f = tesela(k[0], k[1], k[2], k[3])
                if (!f.exists() || f.length() == 0L) bajarTesela(u, f)
                val tipo = if (k[0] == "topo") "image/png" else "image/jpeg"
                if (f.exists() && f.length() > 0) return WebResourceResponse(tipo, null, f.inputStream())
                // sin cobertura y sin esa tesela: se amplía un trozo de la de menos zoom que sí esté guardada (se ve algo borrosa, pero se ve)
                val r = recorte(k[0], k[1].toInt(), k[2].toInt(), k[3].toInt())
                return if (r != null) WebResourceResponse(tipo, null, java.io.ByteArrayInputStream(r))
                else WebResourceResponse(tipo, null, 404, "Sin cobertura", emptyMap(), java.io.ByteArrayInputStream(ByteArray(0)))
            }
        }
        // 📷 foto de un punto (3 nov): el <input type=file> de la página abre la cámara o la galería
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView?, cb: android.webkit.ValueCallback<Array<Uri>>?, p: FileChooserParams?): Boolean {
                fotoCb?.onReceiveValue(null); fotoCb = cb
                val galeria = Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE)
                val extra = mutableListOf<Intent>()
                try {
                    val d = File(cacheDir, "compartir").apply { mkdirs() }; val f = File(d, "foto-${System.currentTimeMillis()}.jpg"); fotoFile = f
                    fotoCam = androidx.core.content.FileProvider.getUriForFile(this@GrabarActivity, "es.losdelasclaras.rutas.fileprovider", f)
                    extra.add(Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE).putExtra(android.provider.MediaStore.EXTRA_OUTPUT, fotoCam)
                        .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION))
                } catch (e: Exception) { fotoCam = null; fotoFile = null }
                val ch = Intent.createChooser(galeria, "Foto del punto").putExtra(Intent.EXTRA_INITIAL_INTENTS, extra.toTypedArray())
                return try { startActivityForResult(ch, 77); true } catch (e: Exception) { fotoCb = null; false }
            }
        }
        web.addJavascriptInterface(Puente(), "Nativo")
        // 21 dic 2026 · Android 15/16 (targetSdk 36): la pantalla ocupa también la zona de las barras del sistema;
        // se deja un margen de su tamaño para que nada quede tapado.
        val caja = android.widget.FrameLayout(this)
        caja.setBackgroundColor(android.graphics.Color.WHITE)
        caja.addView(web, android.widget.FrameLayout.LayoutParams(-1, -1))
        if (Build.VERSION.SDK_INT >= 35) caja.setOnApplyWindowInsetsListener { v, ins ->
            val m = ins.getInsets(android.view.WindowInsets.Type.systemBars() or android.view.WindowInsets.Type.displayCutout() or android.view.WindowInsets.Type.ime())
            v.setPadding(m.left, m.top, m.right, m.bottom)
            ins }
        setContentView(caja)
        // 21 dic 2026 · Android 16: el botón «atrás» ya no llama a onBackPressed; se recoge aquí y hace lo mismo
        if (Build.VERSION.SDK_INT >= 33) onBackInvokedDispatcher.registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT) { atras() }
        desdeIcono = intent?.getBooleanExtra("desdeIcono", false) == true
        datosDe(intent)
        web.loadUrl("file:///android_asset/grabar.html")
        Buzon.reintentar(this)
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) permisos()
    }
    private var desdeIcono = false
    override fun onNewIntent(i: Intent?) { super.onNewIntent(i); setIntent(i); desdeIcono = i?.getBooleanExtra("desdeIcono", false) == true; datosDe(i); web.evaluateJavascript("cargaSeguir();refresca();miraZona();window.abrePedido&&abrePedido()", null) }
    override fun onResume() { super.onResume(); aLaApp = false; mirar(); brujula(true); reanudar(); try { web.evaluateJavascript("window.movilListo&&movilListo()", null) } catch (e: Exception) {} }   // al volver de un ajuste, la lista «Preparar el móvil» se pone al día
    override fun onPause() { super.onPause(); soltar(); brujula(false) }
    /** 29 nov 2026: «atrás» lo decide la pantalla (atras() en grabar.html): cierra lo abierto o hace lo mismo que 🏠. */
    @Deprecated("") override fun onBackPressed() { atras() }
    private fun atras() {
        try { web.evaluateJavascript("window.atras?atras():false") { r -> if (r != "true") runOnUiThread { aLaApp = true; finish() } } }
        catch (e: Exception) { aLaApp = true; finish() } }
    /** 19 nov 2026: si se sale de esta pantalla mientras se graba (botón de inicio, otra app, pantalla apagada…) se cierra el
     *  mapa de la app que hubiera quedado detrás (p. ej. tras ir con 🏠 o «Añadir un segundo track»). Así, al tocar el icono,
     *  Android no reabre ese mapa sino que la app arranca de cero y viene aquí. No se hace si se va a la app a propósito. */
    private var aLaApp = false
    override fun onStop() { super.onStop()
        if (!aLaApp && !isChangingConfigurations && Grab.prefs(this).getBoolean("activo", false)) cerrarAppDetras() }

    // ---------- brújula: hacia dónde mira el móvil (sensor de rotación), corregida al norte geográfico ----------
    private var sm: android.hardware.SensorManager? = null
    private var hayBrujula = false
    private var decl = 0f
    private var ultRumbo = -999f
    private var ultEnvio = 0L
    private val rm = FloatArray(9); private val ori = FloatArray(3)
    private fun brujula(on: Boolean) {
        val m = sm ?: (getSystemService(SENSOR_SERVICE) as android.hardware.SensorManager).also { sm = it }
        if (!on) { m.unregisterListener(this); return }
        val s = m.getDefaultSensor(android.hardware.Sensor.TYPE_ROTATION_VECTOR) ?: m.getDefaultSensor(android.hardware.Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR)
        hayBrujula = s != null
        if (s != null) m.registerListener(this, s, android.hardware.SensorManager.SENSOR_DELAY_UI)
    }
    override fun onSensorChanged(e: android.hardware.SensorEvent) {
        android.hardware.SensorManager.getRotationMatrixFromVector(rm, e.values)
        android.hardware.SensorManager.getOrientation(rm, ori)
        var g = Math.toDegrees(ori[0].toDouble()).toFloat() + decl
        // con la pantalla girada (apaisado) el norte del móvil cambia
        @Suppress("DEPRECATION") val rot = windowManager.defaultDisplay.rotation
        g += when (rot) { android.view.Surface.ROTATION_90 -> 90f; android.view.Surface.ROTATION_180 -> 180f; android.view.Surface.ROTATION_270 -> 270f; else -> 0f }
        g = ((g % 360f) + 360f) % 360f
        val ahora = System.currentTimeMillis(); val d = Math.abs(((g - ultRumbo + 540f) % 360f) - 180f)
        if (ahora - ultEnvio < 150 || d < 1.5f) return
        ultEnvio = ahora; ultRumbo = g
        web.evaluateJavascript("rumbo($g)", null)
    }
    override fun onAccuracyChanged(s: android.hardware.Sensor?, a: Int) {}

    /** La web pasa su «buzón» (…?b=CÓDIGO) y, al seguir, el track (extras «t» = [[lat,lon,alt]…] y «n» = nombre). */
    private fun datosDe(i: Intent?) {
        val b = i?.data?.getQueryParameter("b")
        if (b != null && Regex("[A-Za-z0-9]{12,40}").matches(b)) getSharedPreferences("buzon", MODE_PRIVATE).edit().putString("b", b).apply()
        // 12 dic 2026: «p=1» si la web dice que es administrador o editor: ve lo que está en pruebas (📡 en directo)
        val pr = i?.data?.getQueryParameter("p")
        if (pr == "0" || pr == "1") Grab.prefs(this).edit().putBoolean("probador", pr == "1").apply()
        // 21 dic 2026: «u=1» si en ese móvil la web está marcada como de administrador: el contador anónimo de la pantalla de grabar no cuenta
        val uc = i?.data?.getQueryParameter("u")
        if (uc == "0" || uc == "1") Grab.prefs(this).edit().putBoolean("nocontar", uc == "1").apply()
        // 21 nov 2026: desde Mis cosas › «Ver y guardar mapas» (intent://mapas) o «Guardar el mapa de este track» (seguir + S.m=1)
        if (i?.data?.host == "mapas") Grab.prefs(this).edit().putString("pedido", "mapas").apply()
        if (i?.data?.host == "seguir" && i.getStringExtra("m") == "1") Grab.prefs(this).edit().putString("pedido", "zona").apply()
        val z = i?.getStringExtra("z")
        if (i?.data?.host == "zona" && z != null && Regex("^-?[\\d.]+(,-?[\\d.]+){3}$").matches(z))
            Grab.prefs(this).edit().putString("zona", JSONObject().put("z", z).put("n", i.getStringExtra("n") ?: "la zona").toString()).apply()
        val t = i?.getStringExtra("t")
        if (i?.data?.host == "seguir" && t != null) try {
            val a = JSONArray(t); if (a.length() >= 2)
            {
                Grab.prefs(this).edit().putLong("seguir_t", System.currentTimeMillis()).apply()   // 9 dic 2026: cuándo se pidió seguir (caduca a las 12 h)   // si ya se sigue otro track, este queda pendiente: la pantalla pregunta si cambiarlo o añadirlo como secundario
                // 23 dic 2026: con la dirección de la entrada del blog (para «📖 Leer la entrada del blog»)
                val bu = (i.getStringExtra("u") ?: "").takeIf { it.length < 400 && Regex("^https://[^\\s\"<>]+$").matches(it) } ?: ""
                val nuevo = JSONObject().put("n", i.getStringExtra("n") ?: "Track").put("t", a).put("u", bu).toString()
                val p = Grab.prefs(this); val ya = try { JSONObject(p.getString("seguir", "") ?: "") } catch (e: Exception) { null }
                val mismo = ya != null && ya.optString("n") == (i.getStringExtra("n") ?: "Track") && (ya.optJSONArray("t")?.length() ?: 0) == a.length()
                val mismo2 = try { JSONObject(p.getString("seguir2", "") ?: "").optString("n") == (i.getStringExtra("n") ?: "Track") } catch (e: Exception) { false }
                if (ya == null) p.edit().putString("seguir", nuevo).remove("seguir_nuevo").apply()
                // pedido con «➕ Añadir un segundo track» (hace menos de 10 min): entra directo como secundario
                else if (!mismo && System.currentTimeMillis() - p.getLong("anadir2", 0L) < 600000) { p.edit().putString("seguir2", nuevo).remove("seguir_nuevo").remove("anadir2").putBoolean("anadido2", true).apply() }
                else if (!mismo && !mismo2) p.edit().putString("seguir_nuevo", nuevo).apply()
            }
        } catch (e: Exception) {}
    }

    /** Mapas: topográfico (OpenTopoMap) y los del IGN (mapa ráster MTN y ortofoto PNOA), los mismos de la app. Cada uno en su carpeta. */
    private fun urlDe(capa: String, z: String, x: String, y: String, n: Int = 0) = when (capa) {
        "ign" -> "https://www.ign.es/wmts/mapa-raster?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=MTN&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=$z&TileRow=$y&TileCol=$x"
        "orto" -> "https://www.ign.es/wmts/pnoa-ma?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=$z&TileRow=$y&TileCol=$x"
        else -> "https://" + "abc"[n % 3] + ".tile.opentopomap.org/$z/$x/$y.png" }
    /** [capa, z, x, y] de una dirección de tesela, o null si no es de un mapa. */
    private fun teselaDe(u: String): List<String>? {
        Regex("^https://[abc]\\.tile\\.opentopomap\\.org/(\\d+)/(\\d+)/(\\d+)\\.png$").find(u)?.let { val (z, x, y) = it.destructured; return listOf("topo", z, x, y) }
        Regex("^https://www\\.ign\\.es/wmts/(mapa-raster|pnoa-ma)\\?.*TileMatrix=(\\d+)&TileRow=(\\d+)&TileCol=(\\d+)$").find(u)?.let {
            val (sv, z, y, x) = it.destructured; return listOf(if (sv == "pnoa-ma") "orto" else "ign", z, x, y) }
        return null }
    /** Trozo ampliado de una tesela guardada de menos zoom (hasta 6 niveles menos), o null si no hay ninguna. */
    private fun recorte(capa: String, z: Int, x: Int, y: Int): ByteArray? {
        for (dz in 1..6) { val zz = z - dz; if (zz < 0) break
            val f = tesela(capa, "$zz", "${x shr dz}", "${y shr dz}"); if (!f.exists() || f.length() == 0L) continue
            return try { val bm = BitmapFactory.decodeFile(f.path) ?: continue
                val n = 1 shl dz; val sz = bm.width / n; if (sz < 4) return null
                val parte = Bitmap.createBitmap(bm, (x and (n - 1)) * sz, (y and (n - 1)) * sz, sz, sz)
                val esc = Bitmap.createScaledBitmap(parte, bm.width, bm.height, true)
                val o = java.io.ByteArrayOutputStream(); esc.compress(if (capa == "topo") Bitmap.CompressFormat.PNG else Bitmap.CompressFormat.JPEG, 85, o); o.toByteArray()
            } catch (e: Exception) { null } }
        return null }
    /** Mapas (topo, ign, orto) que tienen guardado algo en ese sitio, a ese zoom o menos. */
    private fun capasCon(la: Double, lo: Double, z: Int): List<String> = listOf("topo", "ign", "orto").filter { cp ->
        (0..6).any { dz -> val zz = z - dz; if (zz < 0) false else { val n = 1 shl zz; val x = ((lo + 180) / 360 * n).toInt(); val r = Math.toRadians(la)
            val y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n).toInt(); val f = tesela(cp, "$zz", "$x", "$y"); f.exists() && f.length() > 0 } } }
    private fun tesela(capa: String, z: String, x: String, y: String) = File(teselas, "$capa/$z/$x/$y" + if (capa == "topo") ".png" else ".jpg")
    private fun bajarTesela(u: String, f: File): Boolean = try {
        val k = java.net.URL(u).openConnection() as java.net.HttpURLConnection
        k.connectTimeout = 8000; k.readTimeout = 12000; k.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android) LosDeLasClaras-Rutas/1.0"); k.setRequestProperty("Referer", "https://losdelasclaras.github.io/rutas/")
        if (k.responseCode == 200) { f.parentFile?.mkdirs(); val tmp = File(f.path + ".tmp"); k.inputStream.use { i -> tmp.outputStream().use { i.copyTo(it) } }; tmp.renameTo(f); k.disconnect(); true }
        else { k.disconnect(); false }
    } catch (e: Exception) { false }

    // ---------- posición en directo (mientras se ve la pantalla) ----------
    @SuppressLint("MissingPermission")
    private fun mirar() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED &&
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) return
        val m = getSystemService(LOCATION_SERVICE) as LocationManager; lm = m
        try { m.removeUpdates(this) } catch (e: Exception) {}
        // primero lo último que sepa el móvil (sale al momento), luego GPS y red
        var mejor: Location? = null
        for (pr in listOf(LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER)) try { val l = m.getLastKnownLocation(pr)
            if (l != null && (mejor == null || l.time > mejor.time)) mejor = l } catch (e: Exception) {}
        mejor?.let { if (System.currentTimeMillis() - it.time < 24 * 3600000L) mandar(it) }
        try { m.requestLocationUpdates(LocationManager.GPS_PROVIDER, 1000L, 0f, this, Looper.getMainLooper()) } catch (e: Exception) {}
        try { m.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 3000L, 0f, this, Looper.getMainLooper()) } catch (e: Exception) {}
    }
    private fun soltar() { try { lm?.removeUpdates(this) } catch (e: Exception) {} }
    override fun onLocationChanged(l: Location) {
        // con GPS reciente, la de la red (menos precisa) no lo pisa
        if (l.provider == LocationManager.GPS_PROVIDER) ultGps = System.currentTimeMillis()
        else if (System.currentTimeMillis() - ultGps < 15000) return
        mandar(l)
    }
    private fun mandar(l: Location) {
        try { decl = android.hardware.GeomagneticField(l.latitude.toFloat(), l.longitude.toFloat(), l.altitude.toFloat(), System.currentTimeMillis()).declination } catch (e: Exception) {}
        // sin brújula: la flecha, hacia donde caminas
        if (!hayBrujula && l.hasBearing() && l.hasSpeed() && l.speed > 0.8f) web.evaluateJavascript("rumbo(${l.bearing})", null)
        val alt = if (l.hasAltitude()) l.altitude.toString() else "null"
        web.evaluateJavascript("pos(${l.latitude},${l.longitude},${if (l.hasAccuracy()) l.accuracy else 0f},$alt)", null)
    }
    @Deprecated("") override fun onStatusChanged(p: String?, s: Int, e: Bundle?) {}
    override fun onProviderEnabled(p: String) {}
    override fun onProviderDisabled(p: String) {}

    private fun permisos(): Boolean {
        val faltan = mutableListOf<String>()
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            faltan += Manifest.permission.ACCESS_FINE_LOCATION; faltan += Manifest.permission.ACCESS_COARSE_LOCATION }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            faltan += Manifest.permission.POST_NOTIFICATIONS
        if (faltan.isEmpty()) return true
        requestPermissions(faltan.toTypedArray(), 5); return false
    }
    override fun onRequestPermissionsResult(rc: Int, p: Array<out String>, r: IntArray) {
        super.onRequestPermissionsResult(rc, p, r)
        if (rc == 6) { if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) mirar()
            web.evaluateJavascript("window.movilListo&&movilListo()", null); return }
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) { mirar(); if (empezarTrasPermiso) arrancar() }
        else web.evaluateJavascript("sinPermiso()", null)
        empezarTrasPermiso = false
    }
    /** 6 dic 2026: si se estaba grabando (sin pausa) y el GPS se paró porque Android cerró la app (p. ej. al instalar un APK nuevo
     *  a mitad de ruta), vuelve a arrancarlo solo. Lo grabado antes sigue en el archivo; solo se pierde el rato que estuvo cerrada. */
    private fun reanudar() {
        val p = Grab.prefs(this)
        if (!p.getBoolean("activo", false) || p.getLong("pz", 0) != 0L || GrabarService.vivo) return
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) return
        try { servicio(null) } catch (e: Exception) { return }
        try { web.evaluateJavascript("refresca();window.toast&&toast('▶ Grabación reanudada')", null) } catch (e: Exception) {}
    }
    private fun servicio(accion: String?) {
        val i = Intent(this, GrabarService::class.java); if (accion != null) i.action = accion
        if (accion == "parar") { startService(i); return }
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(i) else startService(i)
    }
    /** Mientras se graba, el icono tiene que llevar aquí: se cierra la app principal (la web) que quedaba detrás,
     *  así al tocar el icono Android no la trae a ella sino que arranca de nuevo y salta a esta pantalla. */
    private fun cerrarAppDetras() { try { val am = getSystemService(ACTIVITY_SERVICE) as ActivityManager
        for (t in am.appTasks) { val b = t.taskInfo.baseIntent.component?.className ?: continue
            if (!b.contains("Grabar") && (b.contains("LauncherActivity") || b.contains("WebActivity"))) t.finishAndRemoveTask() } } catch (e: Exception) {} }
    private fun hayAppDetras(): Boolean = try { (getSystemService(ACTIVITY_SERVICE) as ActivityManager).appTasks.any { val b = it.taskInfo.baseIntent.component?.className ?: ""
        b.contains("LauncherActivity") || b.contains("WebActivity") } } catch (e: Exception) { false }
    private fun arrancar() {
        val p = Grab.prefs(this)
        cerrarAppDetras()
        if (!p.getBoolean("activo", false)) { Grab.archivo(this).delete(); try { Grab.baro(this).delete() } catch (e: Exception) {}; Puntos.borrar(this)
            p.edit().putBoolean("activo", true).putLong("t0", System.currentTimeMillis()).putLong("pau", 0).putLong("pz", 0).apply() }
        servicio(null); web.evaluateJavascript("refresca()", null)
    }

    inner class Puente {
        private val c get() = this@GrabarActivity
        @JavascriptInterface fun estado(): String { val p = Grab.prefs(c)
            return JSONObject().put("activo", p.getBoolean("activo", false)).put("t0", p.getLong("t0", 0)).put("pau", p.getLong("pau", 0))
                .put("pz", p.getLong("pz", 0)).put("ultima", Grab.ultima(c).exists())
                .put("corte", p.getLong("corte", 0)).put("coche", Grab.cocheOn(c)).put("cocheMs", p.getLong("coche_ms", 0)).put("cocheVisto", p.getBoolean("coche_visto", false)).toString() }
        @JavascriptInterface fun puntos(desde: Int): String {
            val a = JSONArray(); val l = Grab.leer(Grab.archivo(c))
            for (i in desde until l.size) { val q = l[i]; a.put(JSONArray().put(q[0]).put(q[1]).put(if (q[2].isNaN()) JSONObject.NULL else q[2]).put(q[3])) }
            return a.toString() }
        @JavascriptInterface fun empezar() = runOnUiThread { if (permisos()) arrancar() else empezarTrasPermiso = true }
        @JavascriptInterface fun pausa() = runOnUiThread { val p = Grab.prefs(c)
            if (p.getLong("pz", 0) == 0L) { p.edit().putLong("pz", System.currentTimeMillis()).apply(); servicio("pausa") }
            else { p.edit().putLong("pau", p.getLong("pau", 0) + System.currentTimeMillis() - p.getLong("pz", 0)).putLong("pz", 0).apply(); servicio(null) }
            web.evaluateJavascript("refresca()", null) }
        /** Termina: guarda una copia, el GPX (con los puntos) en Descargas y lo pasa a la app por el buzón. */
        @JavascriptInterface fun terminar(nombre: String) = runOnUiThread {
            try { Directo.parar(c) } catch (e: Exception) {}   // antes de borrar el archivo: el último envío lleva el recorrido entero
            servicio("parar")
            val f = Grab.archivo(c); val pts = Grab.leer(f)
            if (pts.size < 2) { Grab.prefs(c).edit().putBoolean("activo", false).remove("t0").remove("pau").remove("pz").apply(); f.delete()
                web.evaluateJavascript("cierra();refresca();aviso('No había nada grabado todavía (el GPS no había dado ningún punto).')", null); return@runOnUiThread }
            f.copyTo(Grab.ultima(c), true)
            try { f.copyTo(File(filesDir, "grabacion-" + System.currentTimeMillis() + ".txt"), true) } catch (e: Exception) {}
            val wps = Puntos.leer(c); Puntos.borrar(c)
            Grab.prefs(c).edit().putBoolean("activo", false).remove("t0").remove("pau").remove("pz").putString("nombre", nombre).putString("wps", wps.toString()).apply(); f.delete()
            hecho(pts, nombre, wps) }
        @JavascriptInterface fun tirar() = runOnUiThread { servicio("parar"); Grab.archivo(c).delete(); try { Grab.baro(c).delete() } catch (e: Exception) {}
            Grab.prefs(c).edit().putBoolean("activo", false).remove("t0").remove("pau").remove("pz").apply()
            // los puntos no se tiran: pasan a la app igualmente
            val w = Puntos.leer(c); Puntos.borrar(c); if (w.length() > 0) Buzon.enviar(c, emptyList(), "Puntos", w) {}
            web.evaluateJavascript("refresca()", null) }
        /** 15 nov 2026: «Pasar otra vez a la app» la última grabación (la app no la duplica: si ya la tiene, solo añade los puntos que falten). */
        @JavascriptInterface fun reenviar() = runOnUiThread {
            val p = Grab.prefs(c); val n = p.getString("nombre", "Recorrido grabado") ?: "Recorrido grabado"
            val w = try { JSONArray(p.getString("wps", "[]")) } catch (e: Exception) { JSONArray() }
            val pts = Grab.leer(Grab.ultima(c))
            if (pts.size < 2) { web.evaluateJavascript("aviso('No hay ninguna grabación guardada')", null); return@runOnUiThread }
            // sin volver a hacer el GPX de Descargas (ya está)
            val js = "hecho(" + JSONObject.quote(n) + "," + JSONObject.quote(p.getString("donde", "") ?: "") + ",\u0001EST\u0001)"
            val hay = getSharedPreferences("buzon", MODE_PRIVATE).getString("b", null) != null
            web.evaluateJavascript(js.replace("\u0001EST\u0001", if (hay) "'enviando'" else "'sinbuzon'"), null)
            Buzon.enviar(c, pts, n, w) { ok -> if (hay) runOnUiThread { web.evaluateJavascript(js.replace("\u0001EST\u0001", if (ok) "'ok'" else "'pendiente'"), null) } } }
        @JavascriptInterface fun recuperar() = runOnUiThread {
            val p = Grab.prefs(c); val n = p.getString("nombre", "Recorrido grabado") ?: "Recorrido grabado"
            val w = try { JSONArray(p.getString("wps", "[]")) } catch (e: Exception) { JSONArray() }
            hecho(Grab.leer(Grab.ultima(c)), n, w, false) }
        /** Compartir el GPX guardado como archivo: WhatsApp, Wikiloc, correo… */
        @JavascriptInterface fun compartir() = runOnUiThread {
            val u = Grab.prefs(c).getString("uri", null) ?: return@runOnUiThread
            val i = Intent(Intent.ACTION_SEND).setType("application/gpx+xml").putExtra(Intent.EXTRA_STREAM, Uri.parse(u)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            try { startActivity(Intent.createChooser(i, "Enviar el recorrido (GPX)")) } catch (e: Exception) {} }
        @JavascriptInterface fun bateria() = runOnUiThread {
            try { startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:$packageName"))) }
            catch (e: Exception) { try { startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))) } catch (x: Exception) {} } }
        /* ---------- 9 nov 2026: «⚙️ Preparar el móvil para grabar» (móviles antiguos y marcas que cortan el GPS en segundo plano) ---------- */
        private fun tiene(x: String) = checkSelfPermission(x) == PackageManager.PERMISSION_GRANTED
        @JavascriptInterface fun movil(): String {
            val pm = getSystemService(POWER_SERVICE) as PowerManager; val lm = getSystemService(LOCATION_SERVICE) as LocationManager
            val gps = try { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) } catch (e: Exception) { true }
            return JSONObject().put("sdk", Build.VERSION.SDK_INT).put("android", Build.VERSION.RELEASE).put("marca", Build.MANUFACTURER.lowercase()).put("modelo", Build.MODEL)
                .put("fina", tiene(Manifest.permission.ACCESS_FINE_LOCATION))
                .put("siempre", true).put("siempreDisp", false)   // 22 dic 2026: sin «Permitir siempre» (Google Play)
                .put("notif", if (Build.VERSION.SDK_INT >= 33) tiene(Manifest.permission.POST_NOTIFICATIONS) else (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).areNotificationsEnabled())
                .put("bateria", sinBateria()).put("gps", gps).put("ahorro", pm.isPowerSaveMode).toString()
        }
        @JavascriptInterface fun pedirUbic() = runOnUiThread { requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), 6) }
        /** «Permitir siempre»: en Android 10 sale como pregunta; desde el 11, Android lleva directo a la pantalla del permiso. */
        @JavascriptInterface fun pedirSiempre() = runOnUiThread {
            if (Build.VERSION.SDK_INT < 29) return@runOnUiThread
            if (!tiene(Manifest.permission.ACCESS_FINE_LOCATION)) { requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), 6); return@runOnUiThread }
            try { requestPermissions(arrayOf(Manifest.permission.ACCESS_BACKGROUND_LOCATION), 6) } catch (e: Exception) { ajustesApp() } }
        @JavascriptInterface fun pedirNotif() = runOnUiThread {
            // la primera vez se pregunta; si ya se dijo que no, Android no vuelve a preguntar: se abre su pantalla de ajustes
            val pr = Grab.prefs(c)
            if (Build.VERSION.SDK_INT >= 33 && !tiene(Manifest.permission.POST_NOTIFICATIONS) && !pr.getBoolean("notif_pedida", false)) {
                pr.edit().putBoolean("notif_pedida", true).apply(); requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 6) }
            else try { startActivity(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName)) } catch (e: Exception) { ajustesApp() } }
        @JavascriptInterface fun ajustesGps() = runOnUiThread { try { startActivity(Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)) } catch (e: Exception) {} }
        @JavascriptInterface fun ajustesAhorro() = runOnUiThread { try { startActivity(Intent(Settings.ACTION_BATTERY_SAVER_SETTINGS)) } catch (e: Exception) { ajustesApp() } }
        @JavascriptInterface fun ajustesApp() = runOnUiThread { try { startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$packageName"))) } catch (e: Exception) {} }
        /** Pantallas propias de cada marca (inicio automático, segundo plano). Se prueba una a una; si ninguna existe, los ajustes de la app. */
        @JavascriptInterface fun ajustesMarca() = runOnUiThread {
            val l = listOf(
                "com.miui.securitycenter/com.miui.permcenter.autostart.AutoStartManagementActivity",
                "com.miui.powerkeeper/com.miui.powerkeeper.ui.HiddenAppsConfigActivity",
                "com.huawei.systemmanager/com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity",
                "com.huawei.systemmanager/com.huawei.systemmanager.optimize.process.ProtectActivity",
                "com.hihonor.systemmanager/com.hihonor.systemmanager.startupmgr.ui.StartupNormalAppListActivity",
                "com.coloros.safecenter/com.coloros.safecenter.permission.startup.StartupAppListActivity",
                "com.coloros.safecenter/com.coloros.safecenter.startupapp.StartupAppListActivity",
                "com.oppo.safe/com.oppo.safe.permission.startup.StartupAppListActivity",
                "com.vivo.permissionmanager/com.vivo.permissionmanager.activity.BgStartUpManagerActivity",
                "com.iqoo.secure/com.iqoo.secure.ui.phoneoptimize.BgStartUpManager",
                "com.oneplus.security/com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity",
                "com.samsung.android.lool/com.samsung.android.sm.battery.ui.BatteryActivity",
                "com.samsung.android.lool/com.samsung.android.sm.ui.battery.BatteryActivity",
                "com.asus.mobilemanager/com.asus.mobilemanager.MainActivity",
                "com.meizu.safe/com.meizu.safe.permission.SmartBGActivity",
                "com.letv.android.letvsafe/com.letv.android.letvsafe.AutobootManageActivity")
            val m = Build.MANUFACTURER.lowercase()
            val propias = l.filter { n -> val k = n.substringBefore('/')
                when { m.contains("xiaomi") || m.contains("redmi") || m.contains("poco") -> k.contains("miui")
                    m.contains("huawei") -> k.contains("huawei"); m.contains("honor") -> k.contains("honor") || k.contains("huawei")
                    m.contains("oppo") || m.contains("realme") -> k.contains("coloros") || k.contains("oppo")
                    m.contains("vivo") || m.contains("iqoo") -> k.contains("vivo") || k.contains("iqoo")
                    m.contains("oneplus") -> k.contains("oneplus") || k.contains("coloros"); m.contains("samsung") -> k.contains("samsung")
                    m.contains("asus") -> k.contains("asus"); m.contains("meizu") -> k.contains("meizu"); else -> false } }
            for (n in propias) { try { val i = Intent().setComponent(android.content.ComponentName.unflattenFromString(n)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .putExtra("package_name", packageName).putExtra("package_label", getString(R.string.app_name))
                if (packageManager.resolveActivity(i, 0) != null) { startActivity(i); return@runOnUiThread } } catch (e: Exception) {} }
            ajustesApp() }
        @JavascriptInterface fun sinBateria(): Boolean = if (Build.VERSION.SDK_INT >= 23) (getSystemService(POWER_SERVICE) as PowerManager).isIgnoringBatteryOptimizations(packageName) else true
        /** 🏠: si esta pantalla se abrió sola desde el icono (porque se estaba grabando), detrás no está la app: se abre como al tocar el icono. */
        @JavascriptInterface fun volver() = runOnUiThread {
            aLaApp = true
            if (desdeIcono || !hayAppDetras()) {
                Grab.prefs(c).edit().putLong("volver_t", System.currentTimeMillis()).apply()
                try { startActivity(packageManager.getLaunchIntentForPackage(packageName)!!.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {}
            }
            finish() }
        /** Abrir fuera (Google Maps para «Cómo llegar»). */
        @JavascriptInterface fun abrir(u: String) = runOnUiThread { if (u.startsWith("https://")) try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(u))) } catch (e: Exception) {} }
        // seguir
        @JavascriptInterface fun seguir(): String = Grab.prefs(c).getString("seguir", "") ?: ""
        @JavascriptInterface fun seguirT(): Long = Grab.prefs(c).getLong("seguir_t", 0L)
        @JavascriptInterface fun version(): String = try { packageManager.getPackageInfo(packageName, 0).versionName ?: "?" } catch (e: Exception) { "?" }
        @JavascriptInterface fun dejarSeguir() { Grab.prefs(c).edit().remove("seguir").remove("seguir_nuevo").apply() }
        // dos tracks: principal («seguir»), secundario («seguir2») y el que acaba de llegar mientras ya se seguía otro («seguir_nuevo»)
        /** «➕ Añadir un segundo track»: a la app a elegirlo; el próximo «▶ Seguir» entra como secundario. */
        @JavascriptInterface fun anadir2() = runOnUiThread { aLaApp = true; Grab.prefs(c).edit().putLong("anadir2", System.currentTimeMillis()).putLong("volver_t", System.currentTimeMillis()).apply()
            try { startActivity(packageManager.getLaunchIntentForPackage(packageName)!!.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {} }
        @JavascriptInterface fun anadido2(): Boolean { val p = Grab.prefs(c); val v = p.getBoolean("anadido2", false); if (v) p.edit().remove("anadido2").apply(); return v }
        @JavascriptInterface fun seguir2(): String = Grab.prefs(c).getString("seguir2", "") ?: ""
        @JavascriptInterface fun nuevoSeguir(): String = Grab.prefs(c).getString("seguir_nuevo", "") ?: ""
        @JavascriptInterface fun ponSeguir(rol: String, json: String) { val e = Grab.prefs(c).edit().remove("seguir_nuevo")
            val k = when (rol) { "p" -> "seguir"; "s" -> "seguir2"; else -> null }
            if (k != null) { if (json.isBlank()) e.remove(k) else e.putString(k, json) }
            e.apply() }
        /** Zona elegida en el mapa de la app para guardarla sin cobertura (se lee una vez). */
        @JavascriptInterface fun zona(): String { val p = Grab.prefs(c); val z = p.getString("zona", "") ?: ""; p.edit().remove("zona").apply(); return z }
        @JavascriptInterface fun modoAviso(): String = Grab.modoAviso(c)
        @JavascriptInterface fun ponCoche(b: Boolean) { Grab.prefs(c).edit().putBoolean("coche", b).apply() }
        @JavascriptInterface fun cocheVisto() { Grab.prefs(c).edit().putBoolean("coche_visto", true).apply() }
        @JavascriptInterface fun ponModoAviso(m: String) { if (m in listOf("vs", "v", "no")) Grab.prefs(c).edit().putString("aviso_fuera", m).apply() }
        @JavascriptInterface fun distAviso(): Int = Grab.distAviso(c)
        @JavascriptInterface fun ponDistAviso(n: Int) { if (n == 30 || n == 50 || n == 100) Grab.prefs(c).edit().putInt("aviso_dist", n).apply() }
        /** aviso desde la pantalla (cuando no se graba o en pausa: entonces no lo hace el servicio) */
        @JavascriptInterface fun avisoFuera(fuerte: Boolean) = Grab.avisar(c, fuerte)
        @JavascriptInterface fun vibrar() { try { val v = getSystemService(VIBRATOR_SERVICE) as Vibrator
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 400, 200, 400), -1)) else @Suppress("DEPRECATION") v.vibrate(longArrayOf(0, 400, 200, 400), -1) } catch (e: Exception) {} }
        // puntos
        @JavascriptInterface fun probador(): Boolean = Grab.prefs(c).getBoolean("probador", false)
        @JavascriptInterface fun noContar(): Boolean = Grab.prefs(c).getBoolean("nocontar", false)
        @JavascriptInterface fun nPuntos(): Int = Puntos.leer(c).length()
        /* 12 dic 2026 (PRUEBA): compartir en directo */
        @JavascriptInterface fun directo(): String { val cod = Directo.codigo(c) ?: return "{}"; val p = Grab.prefs(c)
            return JSONObject().put("cod", cod).put("url", Directo.enlace(cod)).put("ult", p.getLong("dirUlt", 0)).put("ok", p.getLong("dirOk", 0)).put("b", Directo.bateria(c)).toString() }
        @JavascriptInterface fun directoOn() = runOnUiThread { val cod = Directo.codigo(c) ?: Directo.empezar(c); mandarEnlace(Directo.enlace(cod)); web.evaluateJavascript("refresca()", null) }
        @JavascriptInterface fun directoEnlace() = runOnUiThread { val cod = Directo.codigo(c) ?: return@runOnUiThread; mandarEnlace(Directo.enlace(cod)) }
        @JavascriptInterface fun directoOff() = runOnUiThread { Directo.parar(c); web.evaluateJavascript("refresca()", null) }
        private fun mandarEnlace(u: String) { val i = Intent(Intent.ACTION_SEND).setType("text/plain")
            .putExtra(Intent.EXTRA_TEXT, "📡 Sigue mi ruta en directo con Andariega: $u")
            try { startActivity(Intent.createChooser(i, "Mandar el enlace del directo")) } catch (e: Exception) {} }
        @JavascriptInterface fun listaPuntos(): String = Puntos.leer(c).toString()
        /** Punto con icono, nota y foto (como en la app): [nombre, lat, lon, alt, ms, icono, nota, foto (jpeg en base64)] */
        @JavascriptInterface fun punto2(j: String): Boolean {
            val o = try { JSONObject(j) } catch (e: Exception) { return false }
            val al = o.optDouble("al", Double.NaN)
            val w = JSONArray().put(o.optString("n", "Punto").take(80)).put(o.getDouble("la")).put(o.getDouble("lo")).put(if (al.isNaN()) JSONObject.NULL else al).put(System.currentTimeMillis())
                .put(o.optString("ic", "otro").take(20)).put(o.optString("nota", "").take(1000)).put(o.optString("fo", ""))
            val l = Puntos.leer(c); l.put(w); Puntos.poner(c, l)
            if (!Grab.prefs(c).getBoolean("activo", false)) Buzon.enviar(c, emptyList(), "Puntos", JSONArray().put(w)) {}
            return true }
        @JavascriptInterface fun punto(n: String, la: Double, lo: Double, al: Double): Boolean {
            val w = JSONArray().put(n.take(80)).put(la).put(lo).put(if (al.isNaN()) JSONObject.NULL else al).put(System.currentTimeMillis())
            // grabando: se guarda para el GPX y se pasa a la app al terminar. Sin grabar: a la app ya (y se queda en el mapa de esta pantalla hasta grabar)
            val l = Puntos.leer(c); l.put(w); Puntos.poner(c, l)
            if (!Grab.prefs(c).getBoolean("activo", false)) Buzon.enviar(c, emptyList(), "Puntos", JSONArray().put(w)) {}
            return true }
        /** Cuántas de esas teselas faltan por guardar (para preguntar solo si hace falta y decir cuánto ocupa). */
        @JavascriptInterface fun capasCon(la: Double, lo: Double, z: Int): String = JSONArray(this@GrabarActivity.capasCon(la, lo, z)).toString()
        @JavascriptInterface fun faltan(lista: String): Int { val a = try { JSONArray(lista) } catch (e: Exception) { return 0 }
            return (0 until a.length()).count { val (cp, z, x, y) = a.getString(it).split("/"); val f = tesela(cp, z, x, y); !(f.exists() && f.length() > 0) } }
        // mapa sin cobertura: bajar la zona del track
        // ---------- mapas guardados: cada zona apunta sus teselas (zonas.json + zona-<id>.txt) para poder borrarla luego ----------
        private fun zf() = File(filesDir, "zonas.json")
        private fun zl(): JSONArray = try { JSONArray(zf().readText()) } catch (e: Exception) { JSONArray() }
        private fun claves(o: JSONObject): List<String> = try { File(filesDir, "zona-" + o.getString("id") + ".txt").readLines().filter { it.isNotBlank() } } catch (e: Exception) { emptyList() }
        private fun fichero(k: String): File? { val v = k.split("/"); return if (v.size == 4) tesela(v[0], v[1], v[2], v[3]) else null }
        private fun tamDir(d: File): Long = d.walkTopDown().filter { it.isFile }.sumOf { it.length() }
        /** Lista de zonas guardadas con lo que ocupan, y lo que ocupa todo (también lo que se ha ido viendo). */
        @JavascriptInterface fun pedido(): String { val p = Grab.prefs(this@GrabarActivity); val v = p.getString("pedido", "") ?: ""; p.edit().remove("pedido").apply(); return v }
        /** 29 nov 2026: mapas que de verdad están en una zona GUARDADA en este punto (no lo que se ha ido viendo, que se borra solo y
         *  hacía creer que había mapas descargados). Se mira la tesela de este punto, de zoom 8 a 17, en la lista de cada zona. */
        @JavascriptInterface fun capasZona(la: Double, lo: Double): String {
            val ks = HashSet<String>(); val a = zl(); for (i in 0 until a.length()) ks.addAll(claves(a.getJSONObject(i)))
            if (ks.isEmpty()) return "[]"
            val r = Math.toRadians(la)
            val out = listOf("topo", "ign", "orto").filter { cp -> (8..17).any { zz -> val n = 1 shl zz; val x = ((lo + 180) / 360 * n).toInt()
                val y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n).toInt(); val key = "$cp/$zz/$x/$y"
                key in ks && (fichero(key)?.let { it.exists() && it.length() > 0 } ?: false) } }
            return JSONArray(out).toString() }
        @JavascriptInterface fun zonas(): String {
            val a = zl(); val out = JSONArray()
            for (i in 0 until a.length()) { val o = a.getJSONObject(i); var b = 0L; for (k in claves(o)) b += fichero(k)?.length() ?: 0L
                out.put(JSONObject(o.toString()).put("b", b)) }
            return JSONObject().put("z", out).put("total", tamDir(teselas)).toString() }
        @JavascriptInterface fun borrarZona(id: String): Boolean {
            val a = zl(); val quedan = JSONArray(); var esta: JSONObject? = null
            for (i in 0 until a.length()) { val o = a.getJSONObject(i); if (o.optString("id") == id) esta = o else quedan.put(o) }
            val z = esta ?: return false
            // las teselas que también use otra zona guardada se quedan
            val otras = HashSet<String>(); for (i in 0 until quedan.length()) otras.addAll(claves(quedan.getJSONObject(i)))
            for (k in claves(z)) if (k !in otras) fichero(k)?.delete()
            File(filesDir, "zona-$id.txt").delete(); zf().writeText(quedan.toString()); return true }
        @JavascriptInterface fun borrarTodo() { teselas.deleteRecursively(); teselas.mkdirs(); val a = zl()
            for (i in 0 until a.length()) File(filesDir, "zona-" + a.getJSONObject(i).optString("id") + ".txt").delete(); zf().delete() }
        @JavascriptInterface fun bajar(lista: String) = bajar(lista, "Zona")
        @JavascriptInterface fun bajar(lista: String, nombre: String) { Thread {
            val a = try { JSONArray(lista) } catch (e: Exception) { return@Thread }
            // 19 nov 2026: pantalla encendida mientras se guarda (si se apagaba, se quedaba a medias sin enterarse)
            val luz = { on: Boolean -> runOnUiThread { try { if (on) window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) } catch (e: Exception) {} } }
            // se apunta la zona (con su lista de teselas) aunque luego falte alguna
            try { val id = System.currentTimeMillis().toString(36)
                File(filesDir, "zona-$id.txt").writeText((0 until a.length()).joinToString("\n") { a.getString(it) })
                val cps = (0 until a.length()).map { a.getString(it).substringBefore("/") }.toSet()
                val cp = if (cps.size > 1) "varios" else cps.firstOrNull() ?: "topo"
                val l = zl(); l.put(JSONObject().put("id", id).put("n", nombre.take(80)).put("capa", cp).put("t", System.currentTimeMillis()).put("nt", a.length())); zf().writeText(l.toString())
            } catch (e: Exception) {}
            val falta = (0 until a.length()).map { a.getString(it) }.filter { k -> val (cp, z, x, y) = k.split("/"); val f = tesela(cp, z, x, y); !(f.exists() && f.length() > 0) }
            val t = a.length(); var h = t - falta.size; var mal = 0; var ultAviso = 0L
            if (falta.isEmpty()) { runOnUiThread { web.evaluateJavascript("bajando($t,$t,false)", null) }; return@Thread }
            luz(true)
            for ((n, k) in falta.withIndex()) {
                val (cp, z, x, y) = k.split("/"); val ok = bajarTesela(urlDe(cp, z, x, y, n), tesela(cp, z, x, y))
                if (ok) h++ else mal++
                if (mal >= 10 && h == t - falta.size) { luz(false); runOnUiThread { web.evaluateJavascript("sinRed()", null) }; return@Thread }
                if (System.currentTimeMillis() - ultAviso > 2500) { ultAviso = System.currentTimeMillis(); val hh = h; runOnUiThread { web.evaluateJavascript("bajando($hh,$t,true)", null) } }
                Thread.sleep(60)
            }
            luz(false); val hf = h; runOnUiThread { web.evaluateJavascript("bajando($hf,$t,true,true)", null) }
        }.start() }
    }

    /** Guarda el GPX en Descargas y enseña el resumen (sin abrir la app: así no se queda colgada). */
    private fun hecho(pts: List<DoubleArray>, nombre: String, wps: JSONArray, enviar: Boolean = true) {
        // 15 nov 2026: lo primero, pasarlo a la app (Mis cosas). Antes, si fallaba el GPX de Descargas, no se pasaba nada.
        // Siempre va a la lista de pendientes: si aún no hay buzón o no hay cobertura, se manda en cuanto se pueda (al abrir la app o esta pantalla).
        val hayBuzon = getSharedPreferences("buzon", MODE_PRIVATE).getString("b", null) != null
        // 15 nov 2026: ¿Android frenó el GPS? (más de un 25 % del recorrido en saltos de más de 120 m, o de media más de 35 m entre puntos; andando suelen ser 3-5 m)
        var tot = 0.0; var hue = 0.0
        for (i in 1 until pts.size) { val d = FloatArray(1); android.location.Location.distanceBetween(pts[i-1][0], pts[i-1][1], pts[i][0], pts[i][1], d); tot += d[0]; if (d[0] > 120f && d[0] < 3000f) hue += d[0] }
        web.evaluateJavascript("window.POCOS=" + (enviar && tot > 1000 && (hue / tot > 0.25 || tot / pts.size > 35)), null)
        val r = guardarGpx(this, pts, nombre, wps)
        if (r != null) Grab.prefs(this).edit().putString("uri", r.second.toString()).putString("donde", r.first).putString("nombre", nombre).apply()
        else Grab.prefs(this).edit().remove("uri").putString("donde", "").putString("nombre", nombre).apply()
        val js = "hecho(" + JSONObject.quote(nombre) + "," + JSONObject.quote(r?.first ?: "") + ",\u0001EST\u0001)"
        if (!enviar) { web.evaluateJavascript(js.replace("\u0001EST\u0001", "'ok'"), null); return }
        web.evaluateJavascript(js.replace("\u0001EST\u0001", if (hayBuzon) "'enviando'" else "'sinbuzon'"), null)
        Buzon.enviar(this, pts, nombre, wps) { ok -> if (hayBuzon) runOnUiThread { web.evaluateJavascript(js.replace("\u0001EST\u0001", if (ok) "'ok'" else "'pendiente'"), null) } }
    }
}

/** Enviar un GPX como archivo desde la web (Chrome no deja mandar .gpx): intent://gpx#Intent;scheme=ldcgpx;…;S.n=nombre.gpx;S.g=<gpx>;end */
class CompartirActivity : Activity() {
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val g = intent?.getStringExtra("g"); var n = intent?.getStringExtra("n") ?: "track.gpx"
        // 9 dic 2026: «⬇ GPX» de la app (intent://guardar…): se guarda en Descargas › Andariega, sin abrir nada
        if (intent?.data?.host == "guardar") {
            if (g != null && (g.contains("<gpx") || g.contains("<kml"))) {
                n = n.replace(Regex("[\\\\/:*?\"<>|]"), " ").trim().take(80).ifEmpty { "track.gpx" }; if (!n.endsWith(".gpx", true) && !n.endsWith(".kml", true)) n += ".gpx"
                val r = guardarEnAndariega(this, n, g)
                android.widget.Toast.makeText(this, if (r != null) "⬇ Guardado en Descargas › Andariega" else "No he podido guardar el archivo", android.widget.Toast.LENGTH_LONG).show() }
            finish(); return }
        if (g == null || !g.contains("<gpx")) { finish(); return }
        n = n.replace(Regex("[^\\w.-]"), "-").take(70); if (!n.endsWith(".gpx")) n += ".gpx"
        try {
            val d = File(cacheDir, "compartir").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
            val f = File(d, n); f.writeText(g)
            val u = androidx.core.content.FileProvider.getUriForFile(this, "es.losdelasclaras.rutas.fileprovider", f)
            val i = Intent(Intent.ACTION_SEND).setType("application/gpx+xml").putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_SUBJECT, n.removeSuffix(".gpx"))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            startActivity(Intent.createChooser(i, "Enviar el GPX"))
        } catch (e: Exception) { android.widget.Toast.makeText(this, "No he podido preparar el GPX", android.widget.Toast.LENGTH_LONG).show() }
        finish()
    }
}
