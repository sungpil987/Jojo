package com.jojo.silentcamera

import android.Manifest
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.media.MediaActionSound
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.view.Gravity
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import android.view.Surface
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.Camera
import androidx.camera.core.CameraInfo
import androidx.camera.core.CameraSelector
import androidx.camera.core.FocusMeteringAction
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import kotlin.math.max

class MainActivity : ComponentActivity() {
    private val lime = Color.rgb(169, 240, 106)
    private val white = Color.WHITE
    private val muted = Color.rgb(177, 184, 177)
    private val dark = Color.rgb(9, 12, 10)
    private val prefs by lazy { getSharedPreferences("camera_settings", MODE_PRIVATE) }
    private val mainHandler = Handler(Looper.getMainLooper())
    private lateinit var cameraExecutor: ExecutorService
    private lateinit var previewView: PreviewView
    private lateinit var statusLabel: TextView
    private lateinit var countdownLabel: TextView
    private lateinit var shutterButton: View
    private lateinit var flashButton: TextView
    private lateinit var galleryThumb: ImageView
    private var cameraProvider: ProcessCameraProvider? = null
    private var camera: Camera? = null
    private var imageCapture: ImageCapture? = null
    private var lensFacing = CameraSelector.LENS_FACING_BACK
    private var flashMode = ImageCapture.FLASH_MODE_OFF
    private var mustPlaySound = false
    private var countdownSeconds = 0
    private var isCountingDown = false
    private var lastSavedUri: Uri? = null
    private var lastTouchX = 0f
    private var lastTouchY = 0f
    private var scaleDetector: ScaleGestureDetector? = null

    private val permissionLauncher = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        if (granted) startCamera() else showPermissionMessage()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.TRANSPARENT
        window.decorView.systemUiVisibility = 0
        cameraExecutor = Executors.newSingleThreadExecutor()
        buildCameraScreen()
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCamera()
        } else {
            permissionLauncher.launch(Manifest.permission.CAMERA)
        }
        loadLatestPhoto()
    }

    private fun buildCameraScreen() {
        val root = FrameLayout(this).apply { setBackgroundColor(Color.BLACK) }
        previewView = PreviewView(this).apply {
            scaleType = PreviewView.ScaleType.FILL_CENTER
            implementationMode = PreviewView.ImplementationMode.COMPATIBLE
        }
        root.addView(previewView, FrameLayout.LayoutParams(-1, -1))

        val topShade = View(this).apply { background = verticalFade(true) }
        root.addView(topShade, FrameLayout.LayoutParams(-1, dp(190), Gravity.TOP))
        val bottomShade = View(this).apply { background = verticalFade(false) }
        root.addView(bottomShade, FrameLayout.LayoutParams(-1, dp(300), Gravity.BOTTOM))

        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(22), dp(8), dp(18), dp(8))
        }
        val brand = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        brand.addView(label("JOJO CAMERA", 12, lime, true, 1.1f))
        statusLabel = label("무음 촬영 준비 중", 11, white, false)
        statusLabel.alpha = .78f
        brand.addView(statusLabel)
        topBar.addView(brand, LinearLayout.LayoutParams(0, -2, 1f))
        flashButton = pillButton("번개 꺼짐").apply { setOnClickListener { cycleFlash() } }
        topBar.addView(flashButton, LinearLayout.LayoutParams(-2, dp(42)).apply { marginEnd = dp(8) })
        val settingsButton = pillButton("설정").apply { setOnClickListener { showSettings() } }
        topBar.addView(settingsButton, LinearLayout.LayoutParams(-2, dp(42)))
        root.addView(topBar, FrameLayout.LayoutParams(-1, dp(72), Gravity.TOP))

        val bottomPanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(22), dp(10), dp(22), dp(18))
        }
        val mode = label("PHOTO   ·   갤러리에 바로 저장", 11, white, true, .8f).apply {
            gravity = Gravity.CENTER
            alpha = .88f
        }
        bottomPanel.addView(mode, LinearLayout.LayoutParams(-1, dp(28)))
        val controls = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val side = LinearLayout.LayoutParams(0, dp(84), 1f)
        val left = FrameLayout(this).apply { gravity = Gravity.CENTER }
        galleryThumb = ImageView(this).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            background = circleDrawable(Color.argb(95, 255, 255, 255), Color.argb(190, 255, 255, 255), dp(1))
            clipToOutline = true
            contentDescription = "최근 사진 열기"
            setOnClickListener { openLatestPhoto() }
        }
        left.addView(galleryThumb, FrameLayout.LayoutParams(dp(54), dp(54), Gravity.CENTER))
        controls.addView(left, side)

        val center = FrameLayout(this).apply { gravity = Gravity.CENTER }
        shutterButton = FrameLayout(this).apply {
            background = circleDrawable(Color.TRANSPARENT, Color.WHITE, dp(4))
            isClickable = true
            isFocusable = true
            contentDescription = "사진 촬영"
            setOnClickListener { requestCapture() }
        }
        val inner = View(this).apply { background = circleDrawable(white, Color.TRANSPARENT, 0) }
        (shutterButton as FrameLayout).addView(inner, FrameLayout.LayoutParams(dp(62), dp(62), Gravity.CENTER))
        center.addView(shutterButton, FrameLayout.LayoutParams(dp(78), dp(78), Gravity.CENTER))
        controls.addView(center, side)

        val right = FrameLayout(this).apply { gravity = Gravity.CENTER }
        val switch = pillButton("전환").apply { setOnClickListener { switchCamera() } }
        right.addView(switch, FrameLayout.LayoutParams(-2, dp(46), Gravity.CENTER))
        controls.addView(right, side)
        bottomPanel.addView(controls, LinearLayout.LayoutParams(-1, dp(90)))
        val foot = label("화면을 탭하면 초점이 맞춰져요", 11, muted, false).apply { gravity = Gravity.CENTER }
        bottomPanel.addView(foot, LinearLayout.LayoutParams(-1, dp(24)))
        root.addView(bottomPanel, FrameLayout.LayoutParams(-1, dp(176), Gravity.BOTTOM))
        ViewCompat.setOnApplyWindowInsetsListener(root) { _, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            topBar.setPadding(dp(22), dp(8) + bars.top, dp(18), dp(8))
            topBar.layoutParams = (topBar.layoutParams as FrameLayout.LayoutParams).apply { height = dp(72) + bars.top }
            bottomPanel.setPadding(dp(22), dp(10), dp(22), dp(18) + bars.bottom)
            bottomPanel.layoutParams = (bottomPanel.layoutParams as FrameLayout.LayoutParams).apply { height = dp(176) + bars.bottom }
            insets
        }

        countdownLabel = label("", 48, white, true).apply {
            gravity = Gravity.CENTER
            setShadowLayer(dp(10).toFloat(), 0f, 0f, Color.BLACK)
            visibility = View.GONE
        }
        root.addView(countdownLabel, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)

        previewView.setOnTouchListener { _, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> { lastTouchX = event.x; lastTouchY = event.y }
                MotionEvent.ACTION_UP -> if (kotlin.math.abs(event.x - lastTouchX) < dp(14) && kotlin.math.abs(event.y - lastTouchY) < dp(14)) focusAt(event.x, event.y)
            }
            scaleDetector?.onTouchEvent(event)
            true
        }
        scaleDetector = ScaleGestureDetector(this, object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
            override fun onScale(detector: ScaleGestureDetector): Boolean {
                val state = camera?.cameraInfo?.zoomState?.value ?: return false
                val ratio = (state.zoomRatio * detector.scaleFactor).coerceIn(state.minZoomRatio, state.maxZoomRatio)
                camera?.cameraControl?.setZoomRatio(ratio)
                return true
            }
        })
        updateFlashButton()
    }

    private fun startCamera() {
        val future = ProcessCameraProvider.getInstance(this)
        future.addListener({
            try {
                cameraProvider = future.get()
                bindCamera()
            } catch (_: Exception) {
                statusLabel.text = "카메라를 시작할 수 없어요"
                toast("카메라를 사용할 수 없어. 다른 앱이 카메라를 쓰는지 확인해줘.")
            }
        }, ContextCompat.getMainExecutor(this))
    }

    private fun bindCamera() {
        val provider = cameraProvider ?: return
        val selector = CameraSelector.Builder().requireLensFacing(lensFacing).build()
        if (!provider.hasCamera(selector)) {
            lensFacing = if (lensFacing == CameraSelector.LENS_FACING_BACK) CameraSelector.LENS_FACING_FRONT else CameraSelector.LENS_FACING_BACK
            toast("이 카메라는 사용할 수 없어.")
            return
        }
        val preview = Preview.Builder().build().also { it.surfaceProvider = previewView.surfaceProvider }
        val capture = ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY)
            .setFlashMode(flashMode)
            .setTargetRotation(previewView.display?.rotation ?: Surface.ROTATION_0)
            .build()
        try {
            provider.unbindAll()
            camera = provider.bindToLifecycle(this, selector, preview, capture)
            imageCapture = capture
            mustPlaySound = CameraInfo.mustPlayShutterSound()
            statusLabel.text = if (mustPlaySound) "이 기기에서는 셔터음이 필요해요" else "무음 촬영 준비 완료"
            updateFlashButton()
        } catch (_: Exception) {
            statusLabel.text = "카메라 연결에 실패했어요"
        }
    }

    private fun cycleFlash() {
        if (lensFacing != CameraSelector.LENS_FACING_BACK || camera?.cameraInfo?.hasFlashUnit() != true) {
            toast("후면 카메라에서만 플래시를 쓸 수 있어.")
            return
        }
        flashMode = when (flashMode) {
            ImageCapture.FLASH_MODE_OFF -> ImageCapture.FLASH_MODE_AUTO
            ImageCapture.FLASH_MODE_AUTO -> ImageCapture.FLASH_MODE_ON
            else -> ImageCapture.FLASH_MODE_OFF
        }
        imageCapture?.flashMode = flashMode
        updateFlashButton()
    }

    private fun updateFlashButton() {
        if (!::flashButton.isInitialized) return
        val text = when (flashMode) {
            ImageCapture.FLASH_MODE_AUTO -> "번개 자동"
            ImageCapture.FLASH_MODE_ON -> "번개 켬"
            else -> "번개 꺼짐"
        }
        flashButton.text = text
        flashButton.alpha = if (lensFacing == CameraSelector.LENS_FACING_BACK) 1f else .5f
    }

    private fun switchCamera() {
        lensFacing = if (lensFacing == CameraSelector.LENS_FACING_BACK) CameraSelector.LENS_FACING_FRONT else CameraSelector.LENS_FACING_BACK
        flashMode = ImageCapture.FLASH_MODE_OFF
        bindCamera()
    }

    private fun focusAt(x: Float, y: Float) {
        val point = previewView.meteringPointFactory.createPoint(x, y)
        val action = FocusMeteringAction.Builder(point, FocusMeteringAction.FLAG_AF or FocusMeteringAction.FLAG_AE)
            .setAutoCancelDuration(3, TimeUnit.SECONDS).build()
        camera?.cameraControl?.startFocusAndMetering(action)
    }

    private fun requestCapture() {
        if (isCountingDown) return
        if (countdownSeconds <= 0) takePhoto() else runCountdown(countdownSeconds)
    }

    private fun runCountdown(seconds: Int) {
        isCountingDown = true
        var remaining = seconds
        fun tick() {
            if (remaining <= 0) {
                countdownLabel.visibility = View.GONE
                isCountingDown = false
                takePhoto()
                return
            }
            countdownLabel.text = remaining.toString()
            countdownLabel.visibility = View.VISIBLE
            remaining -= 1
            mainHandler.postDelayed({ tick() }, 1000)
        }
        tick()
    }

    private fun takePhoto() {
        val capture = imageCapture ?: run { toast("카메라 준비 중이야."); return }
        val fileName = "JOJO_${SimpleDateFormat("yyyyMMdd_HHmmss_SSS", Locale.US).format(Date())}.jpg"
        val values = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
            put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg")
            put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/Jojo Camera")
        }
        val options = ImageCapture.OutputFileOptions.Builder(
            contentResolver,
            MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
            values
        ).build()
        val shouldPlaySound = mustPlaySound || prefs.getBoolean("shutter_sound", false)
        if (shouldPlaySound) playShutterSound()
        animateShutter()
        capture.takePicture(options, cameraExecutor, object : ImageCapture.OnImageSavedCallback {
            override fun onImageSaved(output: ImageCapture.OutputFileResults) {
                runOnUiThread {
                    lastSavedUri = output.savedUri
                    output.savedUri?.let { showThumbnail(it) }
                    toast("사진을 갤러리에 저장했어.")
                }
            }
            override fun onError(exception: ImageCaptureException) {
                runOnUiThread { toast("사진 저장 실패: ${exception.message ?: "다시 시도해줘"}") }
            }
        })
    }

    private fun playShutterSound() {
        try {
            val sound = MediaActionSound()
            sound.load(MediaActionSound.SHUTTER_CLICK)
            sound.play(MediaActionSound.SHUTTER_CLICK)
            mainHandler.postDelayed({ sound.release() }, 1200)
        } catch (_: Exception) { }
    }

    private fun animateShutter() {
        val blink = View(this).apply { setBackgroundColor(Color.WHITE); alpha = .72f }
        val root = window.decorView.findViewById<ViewGroup>(android.R.id.content)
        root.addView(blink, ViewGroup.LayoutParams(-1, -1))
        blink.animate().alpha(0f).setDuration(180).withEndAction { root.removeView(blink) }.start()
    }

    private fun showSettings() {
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(22), dp(8), dp(22), dp(4))
        }
        val soundSwitch = android.widget.Switch(this).apply {
            text = "셔터음 재생"
            textSize = 15f
            setTextColor(white)
            isChecked = mustPlaySound || prefs.getBoolean("shutter_sound", false)
            isEnabled = !mustPlaySound
            setOnCheckedChangeListener { _, checked -> prefs.edit().putBoolean("shutter_sound", checked).apply() }
        }
        content.addView(soundSwitch, LinearLayout.LayoutParams(-1, dp(52)))
        val soundNote = label(
            if (mustPlaySound) "기기 지역 설정에 따라 셔터음이 필수라 끌 수 없어." else "무음 설정은 이 기기에서 허용될 때 적용돼.",
            12, muted, false
        )
        content.addView(soundNote, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(12) })
        val timerTitle = label("촬영 타이머", 14, white, true)
        content.addView(timerTitle, LinearLayout.LayoutParams(-1, dp(30)))
        val radioGroup = RadioGroup(this).apply { orientation = RadioGroup.HORIZONTAL }
        val options = listOf("끔" to 0, "3초" to 3, "10초" to 10)
        options.forEach { (text, value) ->
            val radio = RadioButton(this).apply {
                id = 2000 + value
                textSize = 14f
                setTextColor(white)
                buttonTintList = android.content.res.ColorStateList.valueOf(lime)
                text = text
                isChecked = countdownSeconds == value
                setOnClickListener { countdownSeconds = value }
            }
            radioGroup.addView(radio, RadioGroup.LayoutParams(0, dp(48), 1f))
        }
        content.addView(radioGroup)
        android.app.AlertDialog.Builder(this)
            .setTitle("촬영 설정")
            .setView(content)
            .setPositiveButton("완료", null)
            .show()
    }

    private fun loadLatestPhoto() {
        val projection = arrayOf(MediaStore.Images.Media._ID)
        val selection = "${MediaStore.Images.Media.RELATIVE_PATH} = ?"
        val selectionArgs = arrayOf("${Environment.DIRECTORY_PICTURES}/Jojo Camera/")
        try {
            contentResolver.query(
                MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                projection, selection, selectionArgs,
                "${MediaStore.Images.Media.DATE_ADDED} DESC"
            )?.use { cursor ->
                if (cursor.moveToFirst()) {
                    val id = cursor.getLong(cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID))
                    val uri = Uri.withAppendedPath(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id.toString())
                    lastSavedUri = uri
                    showThumbnail(uri)
                }
            }
        } catch (_: Exception) { }
    }

    private fun showThumbnail(uri: Uri) {
        try {
            galleryThumb.setImageURI(uri)
            galleryThumb.background = circleDrawable(Color.TRANSPARENT, Color.argb(190, 255, 255, 255), dp(1))
        } catch (_: Exception) { }
    }

    private fun openLatestPhoto() {
        val uri = lastSavedUri
        if (uri == null) {
            toast("아직 찍은 사진이 없어.")
            return
        }
        val intent = Intent(Intent.ACTION_VIEW).setDataAndType(uri, "image/jpeg").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        try { startActivity(intent) } catch (_: Exception) { toast("사진 앱을 찾을 수 없어.") }
    }

    private fun showPermissionMessage() {
        statusLabel.text = "카메라 권한이 필요해요"
        android.app.AlertDialog.Builder(this)
            .setTitle("카메라 권한 필요")
            .setMessage("사진 촬영을 위해 카메라 접근 권한을 허용해줘.")
            .setPositiveButton("다시 허용") { _, _ -> permissionLauncher.launch(Manifest.permission.CAMERA) }
            .setNegativeButton("닫기", null)
            .show()
    }


    private fun label(text: String, size: Int, color: Int, bold: Boolean, spacing: Float = 1f) = TextView(this).apply {
        this.text = text
        textSize = size.toFloat()
        setTextColor(color)
        typeface = if (bold) Typeface.create("sans-serif-medium", Typeface.BOLD) else Typeface.create("sans-serif", Typeface.NORMAL)
        letterSpacing = spacing / 100f
        gravity = Gravity.CENTER_VERTICAL
        includeFontPadding = false
    }

    private fun pillButton(text: String) = TextView(this).apply {
        this.text = text
        textSize = 12f
        typeface = Typeface.create("sans-serif-medium", Typeface.BOLD)
        setTextColor(white)
        gravity = Gravity.CENTER
        setPadding(dp(13), 0, dp(13), 0)
        background = rounded(Color.argb(100, 17, 22, 18), Color.argb(105, 255, 255, 255), dp(24), dp(1))
        isClickable = true
        isFocusable = true
    }

    private fun verticalFade(top: Boolean) = GradientDrawable(
        if (top) GradientDrawable.Orientation.TOP_BOTTOM else GradientDrawable.Orientation.BOTTOM_TOP,
        if (top) intArrayOf(Color.argb(190, 0, 0, 0), Color.TRANSPARENT) else intArrayOf(Color.argb(225, 0, 0, 0), Color.TRANSPARENT)
    )

    private fun circleDrawable(fill: Int, stroke: Int, strokeWidth: Int) = GradientDrawable().apply {
        shape = GradientDrawable.OVAL
        setColor(fill)
        if (strokeWidth > 0) setStroke(strokeWidth, stroke)
    }

    private fun rounded(fill: Int, stroke: Int, radius: Int, strokeWidth: Int) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = radius.toFloat()
        if (strokeWidth > 0) setStroke(strokeWidth, stroke)
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()
    private fun toast(message: String) = Toast.makeText(this, message, Toast.LENGTH_SHORT).show()

    override fun onDestroy() {
        super.onDestroy()
        mainHandler.removeCallbacksAndMessages(null)
        if (::cameraExecutor.isInitialized) cameraExecutor.shutdown()
    }
}
