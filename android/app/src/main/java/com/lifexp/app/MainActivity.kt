package com.lifexp.app

import android.Manifest
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.*
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.time.LocalDate
import java.time.ZoneId

class MainActivity : ComponentActivity() {
 private lateinit var web: WebView
 private val origin = "https://armos88.github.io"
 private val game = "$origin/LIFE-XP-/"
 private val steps = HealthPermission.getReadPermission(StepsRecord::class)
 private val distance = HealthPermission.getReadPermission(DistanceRecord::class)
 private val exercise = HealthPermission.getReadPermission(ExerciseSessionRecord::class)
 private val permissions = setOf(steps,distance,exercise)
 private var reply: androidx.webkit.JavaScriptReplyProxy? = null
 private var pendingGeo: GeolocationPermissions.Callback? = null
 private var pendingOrigin: String? = null
 private var fileCallback: ValueCallback<Array<Uri>>? = null
 private val healthRequest = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { refresh() }
 private val geoRequest = registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { grants ->
  pendingGeo?.invoke(pendingOrigin, grants.values.any { it }, false)
  pendingGeo=null; pendingOrigin=null
 }
 private val fileRequest = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
  fileCallback?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result.resultCode,result.data)); fileCallback=null
 }
 private fun trusted(url: String?): Boolean {
  val u=Uri.parse(url ?: return false)
  return u.scheme=="https" && u.host=="armos88.github.io" && (u.port==-1||u.port==443) && (u.path=="/LIFE-XP-"||u.path?.startsWith("/LIFE-XP-/")==true)
 }
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  web=WebView(this); setContentView(web)
  web.settings.apply { javaScriptEnabled=true; domStorageEnabled=true; allowFileAccess=false; allowContentAccess=false; mixedContentMode=WebSettings.MIXED_CONTENT_NEVER_ALLOW; setGeolocationEnabled(true) }
  web.webViewClient=object:WebViewClient(){
   override fun shouldOverrideUrlLoading(view:WebView, request:WebResourceRequest):Boolean {
    if(!request.isForMainFrame)return false
    if(trusted(request.url.toString()))return false
    if(request.url.scheme=="https")runCatching { startActivity(Intent(Intent.ACTION_VIEW,request.url)) }
    return true
   }
  }
  web.webChromeClient=object:WebChromeClient(){
   override fun onGeolocationPermissionsShowPrompt(o:String,callback:GeolocationPermissions.Callback){
    if(o.trimEnd('/')!=origin || !trusted(web.url)){callback.invoke(o,false,false);return}
    if(androidx.core.content.ContextCompat.checkSelfPermission(this@MainActivity,Manifest.permission.ACCESS_FINE_LOCATION)==android.content.pm.PackageManager.PERMISSION_GRANTED || androidx.core.content.ContextCompat.checkSelfPermission(this@MainActivity,Manifest.permission.ACCESS_COARSE_LOCATION)==android.content.pm.PackageManager.PERMISSION_GRANTED){callback.invoke(o,true,false);return}
    pendingGeo?.invoke(pendingOrigin,false,false);pendingGeo=callback;pendingOrigin=o
    geoRequest.launch(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION,Manifest.permission.ACCESS_COARSE_LOCATION))
   }
   override fun onShowFileChooser(view:WebView,callback:ValueCallback<Array<Uri>>,params:FileChooserParams):Boolean{
    fileCallback?.onReceiveValue(null);fileCallback=callback
    return try{fileRequest.launch(params.createIntent());true}catch(e:Exception){fileCallback=null;callback.onReceiveValue(null);true}
   }
  }
  if(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){
   WebViewCompat.addWebMessageListener(web,"LifeXPHealth",setOf(origin)){_,message,source,isMainFrame,proxy->
    if(!isMainFrame||source.toString().trimEnd('/')!=origin||!trusted(web.url))return@addWebMessageListener
    reply=proxy
    when(message.data){
     "connect"->connect()
     "refresh"->refresh()
     "disconnect"->lifecycleScope.launch {
      try{if(HealthConnectClient.getSdkStatus(this@MainActivity)==HealthConnectClient.SDK_AVAILABLE)HealthConnectClient.getOrCreate(this@MainActivity).permissionController.revokeAllPermissions();send(JSONObject().put("status","disconnected"))}catch(e:Exception){send(JSONObject().put("status","error").put("message","Revoke access in Android Health Connect settings."))}
     }
    }
   }
  }
  web.loadUrl(game)
 }
 private fun send(data:JSONObject){if(trusted(web.url))runCatching{reply?.postMessage(data.toString())}}
 private fun connect(){
  if(HealthConnectClient.getSdkStatus(this)!=HealthConnectClient.SDK_AVAILABLE){send(JSONObject().put("status","unavailable"));return}
  lifecycleScope.launch{try{
   val granted=HealthConnectClient.getOrCreate(this@MainActivity).permissionController.getGrantedPermissions()
   if(granted.containsAll(permissions))refresh() else healthRequest.launch(permissions-granted)
  }catch(e:Exception){send(JSONObject().put("status","error").put("message","Health permission request failed."))}}
 }
 private fun refresh(){
  lifecycleScope.launch{
   try{
    if(HealthConnectClient.getSdkStatus(this@MainActivity)!=HealthConnectClient.SDK_AVAILABLE){send(JSONObject().put("status","unavailable"));return@launch}
    val client=HealthConnectClient.getOrCreate(this@MainActivity)
    val granted=client.permissionController.getGrantedPermissions()
    if(permissions.none{it in granted}){send(JSONObject().put("status","denied"));return@launch}
    val day=LocalDate.now();val start=day.atStartOfDay(ZoneId.systemDefault()).toInstant();val end=java.time.Instant.now()
    val range=TimeRangeFilter.between(start,end)
    val data=JSONObject().put("status","ok").put("date",day.toString())
    if(steps in granted)data.put("steps",client.aggregate(AggregateRequest(setOf(StepsRecord.COUNT_TOTAL),range))[StepsRecord.COUNT_TOTAL] ?: JSONObject.NULL)
    if(distance in granted)data.put("meters",client.aggregate(AggregateRequest(setOf(DistanceRecord.DISTANCE_TOTAL),range))[DistanceRecord.DISTANCE_TOTAL]?.inMeters ?: JSONObject.NULL)
    if(exercise in granted)data.put("minutes",client.aggregate(AggregateRequest(setOf(ExerciseSessionRecord.EXERCISE_DURATION_TOTAL),range))[ExerciseSessionRecord.EXERCISE_DURATION_TOTAL]?.toMinutes() ?: JSONObject.NULL)
    send(data)
   }catch(e:Exception){send(JSONObject().put("status","error").put("message","Unable to read Health Connect totals. Check permissions and data sources."))}
  }
 }
}
