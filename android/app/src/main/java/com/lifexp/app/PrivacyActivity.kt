package com.lifexp.app
import android.app.Activity
import android.os.Bundle
import android.widget.TextView
class PrivacyActivity:Activity(){
 override fun onCreate(savedInstanceState:Bundle?){
  super.onCreate(savedInstanceState)
  setContentView(TextView(this).apply{setPadding(32,64,32,32);textSize=18f;text="LIFE XP fitness privacy\n\nOptional read-only access to today's step count, distance and exercise duration supports personal fitness missions. No raw health records, heart rate or sleep data are requested. Totals are passed to the LIFE XP game on this device. No health data is uploaded by our code. You can disconnect in the Fitness tab or revoke access in Android Health Connect settings. XP and completion history may remain on your device. The app does not provide medical advice."})
 }
}
