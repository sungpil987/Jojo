package com.jojo.english

import android.app.Activity
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import java.util.Locale
import kotlin.math.roundToInt

private data class Word(val english: String, val korean: String, val example: String, val exampleKo: String)
private data class UnitData(val title: String, val focus: String, val stage: Int, val words: List<Word>)

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private val ink = Color.rgb(31, 44, 39)
    private val muted = Color.rgb(106, 119, 111)
    private val green = Color.rgb(55, 126, 104)
    private val pale = Color.rgb(246, 247, 243)
    private val line = Color.rgb(226, 232, 225)
    private val white = Color.WHITE
    private val prefs by lazy { getSharedPreferences("english_master", MODE_PRIVATE) }
    private lateinit var page: LinearLayout
    private lateinit var currentContainer: LinearLayout
    private lateinit var tts: TextToSpeech
    private var ttsReady = false
    private var tab = "home"
    private var activeUnit = 0
    private var lessonWords = listOf<Word>()
    private var questionIndex = 0
    private var correctAnswers = 0
    private var answerShown = false
    private var lastWasCorrect = false
    private var reviewWords = listOf<Word>()
    private var reviewIndex = 0
    private var reviewRevealed = false

    private val stageNames = listOf("A1 · 입문", "A2 · 초급", "B1 · 중급", "B2 · 중상급", "C1 · 고급", "C2 · 최상급")
    private val units = listOf(
        UnitData("처음 만나는 영어", "인사와 자기소개", 0, listOf(
            Word("hello", "안녕", "Hello, I'm Peter.", "안녕하세요, 저는 피터예요."), Word("name", "이름", "My name is Mina.", "제 이름은 미나예요."), Word("nice", "좋은, 반가운", "Nice to meet you.", "만나서 반가워요."), Word("friend", "친구", "She is my friend.", "그녀는 내 친구예요."), Word("please", "부디, 제발", "Please sit here.", "여기에 앉아 주세요."), Word("thank", "감사하다", "Thank you for your help.", "도와줘서 고마워요."))),
        UnitData("나와 주변 사람", "사람과 기본 정보", 0, listOf(
            Word("family", "가족", "My family lives nearby.", "우리 가족은 근처에 살아요."), Word("work", "일하다, 일", "I work at a small cafe.", "나는 작은 카페에서 일해요."), Word("live", "살다", "We live in Seoul.", "우리는 서울에 살아요."), Word("often", "자주", "I often walk to work.", "나는 자주 걸어서 출근해요."), Word("together", "함께", "Let's study together.", "함께 공부하자."), Word("about", "~에 관하여", "Tell me about yourself.", "너에 대해 말해 줘."))),
        UnitData("하루와 습관", "일상 동사와 시간", 1, listOf(
            Word("usually", "보통", "I usually get up at seven.", "나는 보통 7시에 일어나요."), Word("prepare", "준비하다", "I prepare lunch at home.", "나는 집에서 점심을 준비해요."), Word("choose", "고르다", "Choose a seat near the window.", "창가 자리를 골라요."), Word("during", "~동안", "I read during my break.", "쉬는 시간 동안 책을 읽어요."), Word("before", "~전에", "Wash your hands before dinner.", "저녁 먹기 전에 손을 씻어요."), Word("quickly", "빠르게", "She quickly finished her work.", "그녀는 일을 빠르게 끝냈어요."))),
        UnitData("부탁과 약속", "정중한 요청과 계획", 1, listOf(
            Word("available", "시간이 되는", "Are you available this evening?", "오늘 저녁 시간 괜찮아요?"), Word("invite", "초대하다", "I'd like to invite you to lunch.", "점심에 당신을 초대하고 싶어요."), Word("schedule", "일정, 일정을 잡다", "Let's check our schedule first.", "먼저 우리 일정을 확인해 봐요."), Word("perhaps", "아마, 어쩌면", "Perhaps we can meet on Friday.", "아마 금요일에 만날 수 있을 거예요."), Word("instead", "대신에", "Let's take the bus instead.", "대신 버스를 타요."), Word("promise", "약속하다, 약속", "I promise to call you tonight.", "오늘 밤 전화한다고 약속할게요."))),
        UnitData("경험과 변화", "경험을 설명하는 표현", 2, listOf(
            Word("experience", "경험", "Traveling alone was a great experience.", "혼자 여행한 것은 멋진 경험이었어요."), Word("improve", "향상시키다", "Practice will improve your speaking.", "연습하면 말하기가 늘 거예요."), Word("realize", "깨닫다", "I realized I had made a mistake.", "나는 실수했다는 걸 깨달았어요."), Word("recently", "최근에", "Have you read anything interesting recently?", "최근에 흥미로운 걸 읽었나요?"), Word("decision", "결정", "It was a difficult decision to make.", "그것은 내리기 어려운 결정이었어요."), Word("opportunity", "기회", "This job is a good opportunity.", "이 일은 좋은 기회예요."))),
        UnitData("의견과 이유", "생각을 논리적으로 말하기", 2, listOf(
            Word("although", "비록 ~일지라도", "Although it was late, we kept talking.", "늦은 시간이었지만 우리는 계속 이야기했어요."), Word("suggest", "제안하다", "I suggest taking a short break.", "잠깐 쉬는 것을 제안해요."), Word("reason", "이유", "What's the main reason for your choice?", "그 선택의 가장 큰 이유가 뭔가요?"), Word("probably", "아마도", "She will probably arrive soon.", "그녀는 아마 곧 도착할 거예요."), Word("opinion", "의견", "In my opinion, this plan is practical.", "내 의견으로는 이 계획은 실용적이에요."), Word("depend", "달려 있다", "The answer depends on the context.", "답은 맥락에 따라 달라져요."))),
        UnitData("일과 협업", "업무와 공동 작업", 3, listOf(
            Word("priority", "우선순위", "Safety is our top priority.", "안전이 우리의 최우선 과제예요."), Word("efficient", "효율적인", "We need a more efficient process.", "더 효율적인 절차가 필요해요."), Word("colleague", "동료", "I discussed the idea with a colleague.", "동료와 그 아이디어를 논의했어요."), Word("deadline", "마감 기한", "We finished the project before the deadline.", "우리는 마감 전에 프로젝트를 끝냈어요."), Word("achieve", "달성하다", "The team achieved its annual goal.", "팀은 연간 목표를 달성했어요."), Word("feedback", "피드백, 의견", "Could you give me honest feedback?", "솔직한 의견을 줄 수 있나요?"))),
        UnitData("사회와 기술", "추상적 주제 설명", 3, listOf(
            Word("significant", "중요한, 상당한", "The change had a significant impact.", "그 변화는 상당한 영향을 미쳤어요."), Word("access", "접근, 이용하다", "Students have access to online resources.", "학생들은 온라인 자료를 이용할 수 있어요."), Word("approach", "접근법, 접근하다", "We need a different approach to the problem.", "그 문제에는 다른 접근법이 필요해요."), Word("benefit", "이점, 혜택", "Regular practice has many benefits.", "꾸준한 연습은 이점이 많아요."), Word("challenge", "도전, 어려움", "Learning a language is a rewarding challenge.", "언어 학습은 보람 있는 도전이에요."), Word("impact", "영향", "Social media can impact our attention.", "소셜 미디어는 우리의 집중력에 영향을 줄 수 있어요."))),
        UnitData("정교한 표현", "뉘앙스와 정확성", 4, listOf(
            Word("compelling", "설득력 있는", "She gave a compelling argument.", "그녀는 설득력 있는 주장을 펼쳤어요."), Word("subtle", "미묘한", "There is a subtle difference in tone.", "어조에 미묘한 차이가 있어요."), Word("assumption", "가정, 추정", "That conclusion rests on a false assumption.", "그 결론은 잘못된 가정에 기초해요."), Word("convey", "전달하다", "It's hard to convey humor in writing.", "글로 유머를 전달하기는 어려워요."), Word("inevitable", "불가피한", "Some change is inevitable.", "어떤 변화는 불가피해요."), Word("precisely", "정확히", "That is precisely what I meant.", "그게 바로 내가 뜻한 바예요."))),
        UnitData("논증과 관점", "복합적인 주장 구성", 4, listOf(
            Word("whereas", "반면에", "The first option is cheap, whereas the second is durable.", "첫 번째 선택지는 싸고, 두 번째는 내구성이 좋아요."), Word("nevertheless", "그럼에도 불구하고", "The task was difficult; nevertheless, we succeeded.", "과제는 어려웠지만 그럼에도 성공했어요."), Word("perspective", "관점", "Try to see the issue from her perspective.", "그녀의 관점에서 문제를 보려고 해 봐요."), Word("coherent", "일관성 있는", "The report presents a coherent explanation.", "그 보고서는 일관성 있는 설명을 제시해요."), Word("implication", "함의, 영향", "We should consider the long-term implications.", "장기적인 함의를 고려해야 해요."), Word("acknowledge", "인정하다", "He acknowledged the limits of the study.", "그는 연구의 한계를 인정했어요."))),
        UnitData("전문적인 영어", "정책과 학술 표현", 5, listOf(
            Word("nuance", "미묘한 차이", "A skilled translator preserves every nuance.", "숙련된 번역가는 모든 미묘한 차이를 살려요."), Word("scrutinize", "면밀히 살피다", "The committee will scrutinize the proposal.", "위원회는 제안서를 면밀히 살필 거예요."), Word("plausible", "그럴듯한", "That is a plausible interpretation of the data.", "그것은 자료에 대한 그럴듯한 해석이에요."), Word("contend", "주장하다", "Some researchers contend that the effect is temporary.", "일부 연구자들은 그 효과가 일시적이라고 주장해요."), Word("underlying", "근본적인", "We need to address the underlying cause.", "근본적인 원인을 다뤄야 해요."), Word("comprehensive", "포괄적인", "The review offers a comprehensive overview.", "그 검토는 포괄적인 개요를 제공해요."))),
        UnitData("유창한 표현", "추상적이고 정밀한 어휘", 5, listOf(
            Word("ambiguous", "모호한", "The wording is ambiguous and open to debate.", "그 표현은 모호해서 논쟁의 여지가 있어요."), Word("resilient", "회복력 있는", "Resilient communities adapt to change.", "회복력 있는 공동체는 변화에 적응해요."), Word("meticulous", "꼼꼼한", "Her meticulous notes caught the error.", "그녀의 꼼꼼한 메모가 오류를 찾아냈어요."), Word("exacerbate", "악화시키다", "Poor communication can exacerbate conflict.", "부족한 소통은 갈등을 악화시킬 수 있어요."), Word("articulate", "명확히 표현하다", "He articulated his concerns with care.", "그는 우려를 신중하고 명확하게 표현했어요."), Word("synthesize", "종합하다", "The essay synthesizes several competing views.", "그 글은 서로 다른 관점 여러 개를 종합해요.")))
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = pale
        window.navigationBarColor = white
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
        tts = TextToSpeech(this, this)
        render()
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts.language = Locale.US
            ttsReady = true
        }
    }

    override fun onDestroy() {
        if (::tts.isInitialized) tts.shutdown()
        super.onDestroy()
    }

    private fun render() {
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(pale) }
        val scroll = ScrollView(this).apply { isFillViewport = true; isVerticalScrollBarEnabled = false }
        page = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(18), dp(20), dp(24)) }
        currentContainer = page
        scroll.addView(page)
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        val nav = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setBackgroundColor(white); setPadding(dp(6), dp(9), dp(6), dp(9)) }
        listOf("home" to "홈", "course" to "코스", "review" to "복습", "record" to "기록").forEach { (key, title) ->
            val item = TextView(this).apply {
                text = title
                textSize = 13f
                gravity = Gravity.CENTER
                setTextColor(if (tab == key) green else muted)
                typeface = if (tab == key) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
                setPadding(0, dp(5), 0, dp(5))
                setOnClickListener { tab = key; render() }
            }
            nav.addView(item, LinearLayout.LayoutParams(0, -2, 1f))
        }
        root.addView(nav)
        setContentView(root)
        when (tab) {
            "home" -> showHome()
            "course" -> showCourse()
            "review" -> showReview()
            else -> showRecord()
        }
    }

    private fun showHome() {
        heading("영어마스터", "오늘도 한 걸음씩. 기초부터 C2까지.")
        val streak = prefs.getInt("streak", 0)
        val xp = prefs.getInt("xp", 0)
        val learned = units.flatMap { it.words }.count { prefs.contains(dueKey(it)) }
        card {
            label("오늘의 학습", 13, muted)
            label("${stageNames[currentStage()]}  ·  나만의 영어 코스", 20, ink, true, 5)
            label("짧은 레슨으로 어휘와 문장 감각을 같이 키워봐.", 14, muted, false, 6)
            action("오늘의 레슨 시작", green) { startUnit(firstOpenUnit()) }
        }
        rowCards("연속 학습" to "${streak}일", "경험치" to "${xp} XP", "배운 단어" to "${learned}개")
        card {
            label("오늘 복습할 단어", 17, ink, true)
            label("${dueWords().size}개가 기다리고 있어. 자주 틀린 단어부터 다시 보자.", 14, muted, false, 8)
            action("복습 시작", white, green) { tab = "review"; render() }
        }
        card {
            label("6단계 장기 코스", 17, ink, true)
            stageNames.forEachIndexed { index, stage ->
                val done = units.withIndex().filter { it.value.stage == index }.count { completed(it.index) }
                label("${stage}     ${done}/2 유닛", 14, if (index <= currentStage()) green else muted, false, 5)
            }
            action("전체 코스 보기", white, green) { tab = "course"; render() }
        }
    }

    private fun showCourse() {
        heading("나의 코스", "차근차근 쌓아 올리는 6단계 영어 여정")
        stageNames.forEachIndexed { stage, name ->
            val group = units.withIndex().filter { it.value.stage == stage }
            card {
                label(name, 18, ink, true)
                label(stageDescription(stage), 13, muted, false, 3)
                group.forEach { (index, unit) ->
                    val done = completed(index)
                    val unlocked = index == 0 || completed(index - 1)
                    label("${if (done) "완료" else if (unlocked) "시작 가능" else "잠김"}  ·  ${unit.title}  ·  ${unit.focus}", 14, if (unlocked) ink else muted, done, 7)
                    if (unlocked && !done) action("레슨 시작 · 단어 6개", white, green) { startUnit(index) }
                }
            }
        }
    }

    private fun showReview() {
        heading("단어 복습", "간격 반복으로 오래 기억에 남게 해보자.")
        if (reviewWords.isEmpty() || reviewIndex >= reviewWords.size) {
            reviewWords = dueWords()
            reviewIndex = 0
            reviewRevealed = false
        }
        if (reviewWords.isEmpty()) {
            card {
                label("복습할 단어가 없어!", 19, ink, true)
                label("코스 레슨을 먼저 하면 틀린 단어와 복습 시기가 된 단어가 여기에 모여.", 14, muted, false, 8)
                action("코스에서 공부하기", green) { tab = "course"; render() }
            }
            return
        }
        val word = reviewWords[reviewIndex]
        card {
            label("복습 ${reviewIndex + 1} / ${reviewWords.size}", 13, muted)
            label(word.english, 30, ink, true, 10)
            action("발음 듣기", white, green) { speak(word.english) }
            if (reviewRevealed) {
                label(word.korean, 21, green, true, 14)
                label(word.example, 16, ink, false, 4)
                label(word.exampleKo, 14, muted)
                action("아직 헷갈려 · 다시 보기", white, green) { finishReview(word, false) }
                action("알고 있어 · 다음 단어", green) { finishReview(word, true) }
            } else action("뜻과 예문 확인", green) { reviewRevealed = true; render() }
        }
        label("많이 틀린 단어는 더 자주, 익숙한 단어는 며칠 뒤에 다시 만나게 돼.", 13, muted, false, 4)
    }

    private fun showRecord() {
        heading("나의 기록", "쌓인 학습이 실력으로 이어지는 중이야.")
        val all = units.flatMap { it.words }
        val learned = all.filter { prefs.contains(dueKey(it)) }
        val mastered = all.count { prefs.getInt(correctKey(it), 0) >= 4 }
        val completedCount = units.indices.count { completed(it) }
        rowCards("경험치" to "${prefs.getInt("xp", 0)} XP", "연속 학습" to "${prefs.getInt("streak", 0)}일", "완료 유닛" to "$completedCount / ${units.size}")
        card {
            label("단어 실력", 18, ink, true)
            label("학습 시작 ${learned.size}개 · 익숙해진 단어 ${mastered}개", 14, muted, false, 8)
            learned.takeLast(30).reversed().forEach { word ->
                label("${word.english}  ·  ${word.korean}", 14, ink, false, 5)
            }
            if (learned.isEmpty()) label("첫 레슨을 시작하면 여기에 학습 기록이 쌓여.", 14, muted)
        }
        card {
            label("이 앱의 학습 방식", 17, ink, true)
            label("처음에는 새 단어와 예문을 배우고, 틀린 단어는 빠르게 다시 만나. 여러 번 맞히면 복습 간격이 1일, 3일, 7일, 14일로 늘어나.", 14, muted)
        }
    }

    private fun startUnit(index: Int) {
        if (index !in units.indices) return
        if (index > 0 && !completed(index - 1)) {
            Toast.makeText(this, "앞 유닛을 먼저 완료하면 다음 코스가 열려.", Toast.LENGTH_SHORT).show()
            return
        }
        activeUnit = index
        lessonWords = units[index].words.shuffled()
        questionIndex = 0
        correctAnswers = 0
        answerShown = false
        tab = "lesson"
        renderLesson()
    }

    private fun renderLesson() {
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setBackgroundColor(pale) }
        val scroll = ScrollView(this).apply { isFillViewport = true }
        page = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(20), dp(20), dp(20), dp(24)) }
        currentContainer = page
        scroll.addView(page)
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)
        if (questionIndex >= lessonWords.size) {
            val unit = units[activeUnit]
            prefs.edit().putBoolean("unit_$activeUnit", true).apply()
            prefs.edit().putInt("xp", prefs.getInt("xp", 0) + 20).apply()
            updateStudyDay()
            heading("레슨 완료", "${unit.title} · ${correctAnswers}/${lessonWords.size} 정답")
            card {
                label(if (correctAnswers == lessonWords.size) "완벽해! 유닛을 마스터했어." else "좋아, 틀린 단어는 복습에 넣어뒀어." , 20, ink, true)
                label("경험치 +${correctAnswers * 5 + 20} XP", 16, green, true, 8)
                action("다음 유닛으로", green) { tab = "course"; render() }
                action("홈으로", white, green) { tab = "home"; render() }
            }
            return
        }
        val word = lessonWords[questionIndex]
        val unit = units[activeUnit]
        val blank = questionIndex % 2 == 1
        val options = if (blank) {
            (listOf(word) + unit.words.filter { it != word }.shuffled().take(3)).shuffled().map { it.english }
        } else {
            (listOf(word) + units.flatMap { it.words }.filter { it != word }.shuffled().take(3)).shuffled().map { it.korean }
        }
        heading("${unit.title}", "${questionIndex + 1} / ${lessonWords.size}  ·  정답 ${correctAnswers}")
        card {
            label(if (blank) "문장 빈칸에 들어갈 단어는?" else "이 단어의 뜻을 골라봐", 14, muted)
            label(if (blank) word.example.replace(word.english, "_____", ignoreCase = true) else word.english, 25, ink, true, 10)
            action("예문 듣기", white, green) { speak(word.example) }
            options.forEach { option ->
                val color = if (!answerShown) white else if (option == if (blank) word.english else word.korean) Color.rgb(222, 241, 230) else white
                action(option, color, ink) { if (!answerShown) answer(word, option, blank) }
            }
            if (answerShown) {
                label(if (lastWasCorrect) "정답이야!" else "정답: ${if (blank) word.english else word.korean}", 16, if (lastWasCorrect) green else Color.rgb(181, 77, 66), true, 10)
                label(word.example, 15, ink)
                label(word.exampleKo, 14, muted)
                action("다음 문제", green) { questionIndex++; answerShown = false; renderLesson() }
            }
        }
        val exit = TextView(this).apply { text = "레슨 나가기"; textSize = 14f; setTextColor(muted); setPadding(0, dp(14), 0, dp(14)); setOnClickListener { tab = "course"; render() } }
        page.addView(exit)
    }

    private fun answer(word: Word, selected: String, blank: Boolean) {
        val expected = if (blank) word.english else word.korean
        lastWasCorrect = selected == expected
        answerShown = true
        if (lastWasCorrect) {
            correctAnswers++
            prefs.edit().putInt("xp", prefs.getInt("xp", 0) + 5).apply()
            val wins = prefs.getInt(correctKey(word), 0) + 1
            prefs.edit().putInt(correctKey(word), wins).putLong(dueKey(word), System.currentTimeMillis() + intervalMillis(wins)).apply()
        } else {
            prefs.edit().putLong(dueKey(word), System.currentTimeMillis()).apply()
        }
        updateStudyDay()
        renderLesson()
    }

    private fun finishReview(word: Word, knewIt: Boolean) {
        val wins = if (knewIt) prefs.getInt(correctKey(word), 0) + 1 else 0
        val delay = if (knewIt) intervalMillis(wins) else 10 * 60 * 1000L
        prefs.edit().putInt(correctKey(word), wins).putLong(dueKey(word), System.currentTimeMillis() + delay).apply()
        if (knewIt) prefs.edit().putInt("xp", prefs.getInt("xp", 0) + 2).apply()
        reviewIndex++
        reviewRevealed = false
        updateStudyDay()
        render()
    }

    private fun dueWords(): List<Word> = units.flatMap { it.words }.filter {
        prefs.contains(dueKey(it)) && prefs.getLong(dueKey(it), Long.MAX_VALUE) <= System.currentTimeMillis()
    }.sortedBy { prefs.getLong(dueKey(it), Long.MAX_VALUE) }

    private fun intervalMillis(correct: Int): Long {
        val days = when (correct) { 0, 1 -> 1; 2 -> 3; 3 -> 7; else -> 14 }
        return days * 24 * 60 * 60 * 1000L
    }

    private fun updateStudyDay() {
        val today = System.currentTimeMillis() / 86_400_000L
        val last = prefs.getLong("last_day", -1L)
        if (last != today) {
            val streak = if (last == today - 1) prefs.getInt("streak", 0) + 1 else 1
            prefs.edit().putLong("last_day", today).putInt("streak", streak).apply()
        }
    }

    private fun completed(index: Int) = prefs.getBoolean("unit_$index", false)
    private fun firstOpenUnit() = units.indices.firstOrNull { !completed(it) && (it == 0 || completed(it - 1)) } ?: 0
    private fun currentStage() = units.indexOfFirst { !completed(units.indexOf(it)) }.let { if (it < 0) 5 else units[it].stage }
    private fun dueKey(word: Word) = "due_${word.english}"
    private fun correctKey(word: Word) = "correct_${word.english}"
    private fun speak(text: String) { if (ttsReady) tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "english_master_tts") else Toast.makeText(this, "음성 엔진을 준비 중이야.", Toast.LENGTH_SHORT).show() }
    private fun stageDescription(stage: Int) = listOf("인사, 숫자, 일상 표현", "생활 속 대화와 부탁", "경험과 의견을 문장으로", "업무와 사회 주제 토론", "정교한 어휘와 논증", "유창하고 정확한 고급 영어")[stage]

    private fun heading(title: String, subtitle: String) {
        label(title, 25, ink, true)
        label(subtitle, 14, muted, false, 4)
        page.addView(View(this), LinearLayout.LayoutParams(1, dp(10)))
    }

    private fun rowCards(vararg values: Pair<String, String>) {
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        values.forEach { (title, value) ->
            val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(12), dp(13), dp(12), dp(13)); background = shape(white, 16, line, 1) }
            addText(box, title, 12, muted, false)
            addText(box, value, 17, ink, true, 4)
            val params = LinearLayout.LayoutParams(0, -2, 1f).apply { setMargins(dp(3), dp(3), dp(3), dp(10)) }
            row.addView(box, params)
        }
        page.addView(row)
    }

    private fun card(content: LinearLayout.() -> Unit) {
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(15), dp(16), dp(15)); background = shape(white, 18, line, 1) }
        val params = LinearLayout.LayoutParams(-1, -2).apply { setMargins(0, dp(5), 0, dp(10)) }
        page.addView(box, params)
        val previous = currentContainer
        currentContainer = box
        content(box)
        currentContainer = previous
    }

    private fun label(text: String, size: Int, color: Int, bold: Boolean = false, top: Int = 0) {
        addText(currentContainer, text, size, color, bold, top)
    }

    private fun addText(target: LinearLayout, text: String, size: Int, color: Int, bold: Boolean = false, top: Int = 0) {
        val view = TextView(this).apply { this.text = text; textSize = size.toFloat(); setTextColor(color); if (bold) typeface = Typeface.DEFAULT_BOLD; setLineSpacing(dp(2).toFloat(), 1f) }
        val params = LinearLayout.LayoutParams(-1, -2).apply { if (top > 0) topMargin = dp(top) }
        target.addView(view, params)
    }

    private fun action(text: String, fill: Int, textColor: Int = ink, onClick: () -> Unit) {
        val button = Button(this).apply {
            this.text = text
            textSize = 14f
            isAllCaps = false
            setTextColor(textColor)
            background = shape(fill, 13, if (fill == white) line else fill, 1)
            setPadding(dp(12), dp(4), dp(12), dp(4))
            setOnClickListener { onClick() }
        }
        val params = LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8) }
        currentContainer.addView(button, params)
    }

    private fun shape(fill: Int, radius: Int, stroke: Int, width: Int) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = dp(radius).toFloat()
        setStroke(dp(width), stroke)
    }

    private fun dp(value: Int) = (value * resources.displayMetrics.density).roundToInt()
}
