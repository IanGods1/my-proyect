# Room y Compose ya incluyen sus propias reglas de consumo.
# Analizador XML usado para leer archivos Excel (.xlsx).
-dontwarn org.xmlpull.v1.**
-keep class org.xmlpull.v1.** { *; }

# Puente de la página web (guardar y compartir archivos): no se debe renombrar ni quitar.
-keepclassmembers class com.casematch.app.WebActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
