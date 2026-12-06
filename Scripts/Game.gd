extends Node2D

const W := 1600.0
const H := 900.0
const FONT = preload("res://Fonts/NotoSansKR.ttf")
const GOLD := Color("e9c880")
const PALE := Color("f3ead5")
const MUTED := Color("9ba8aa")
const AQUA := Color("68cfca")
const DARK := Color("101b23")
const PANEL := Color("172730")
const HEROES := [
	{"name":"루디", "role":"수호형", "title":"빛의 수호자", "color":Color("72b7d1"), "skill":"정의의 방패", "desc":"아군 전체를 감싸 피해를 막고\n2턴 동안 방어력을 높인다.", "hp":92, "atk":53},
	{"name":"레이첼", "role":"공격형", "title":"불꽃의 지휘관", "color":Color("dc7654"), "skill":"불새 강림", "desc":"불꽃을 휘둘러 적 전체를 공격하고\n화상 효과를 남긴다.", "hp":68, "atk":94},
	{"name":"아일린", "role":"만능형", "title":"황제의 검", "color":Color("c76d69"), "skill":"전광석화", "desc":"번개처럼 돌진해 가장 약한 적에게\n강력한 일격을 날린다.", "hp":76, "atk":88},
	{"name":"델론즈", "role":"마법형", "title":"죽음의 군주", "color":Color("9c83d3"), "skill":"죽음의 일격", "desc":"어둠의 힘으로 모든 적을 베어\n일정 확률로 기절시킨다.", "hp":61, "atk":97},
	{"name":"유이", "role":"지원형", "title":"별빛의 연주자", "color":Color("df9cbd"), "skill":"치유의 선율", "desc":"따뜻한 선율로 아군 전체의\n생명력을 회복한다.", "hp":83, "atk":46}
]
const MODES := ["로비", "모험", "던전", "결투장", "무한의 탑", "영웅 도감"]
var screen := 0
var selected_hero := 0
var selected_floor := 1
var stage := 1
var wave := 1
var enemy_hp := 100
var player_hp := 100
var gold := 12450
var rubies := 320
var turns := 0
var battle_clock := 0.0
var battle := false
var auto_battle := false
var speed_two := false
var notice := ""
var notice_time := 0.0

func _ready() -> void:
	get_window().mode = Window.MODE_FULLSCREEN
	_load_state()
	set_process(true)
	queue_redraw()

func _process(delta: float) -> void:
	if battle and auto_battle:
		battle_clock += delta * (2.0 if speed_two else 1.0)
		if battle_clock >= 0.95:
			battle_clock = 0.0
			_use_skill()
	if notice_time > 0:
		notice_time -= delta
		queue_redraw()

func _draw() -> void:
	_draw_backdrop()
	_draw_topbar()
	match screen:
		0: _draw_lobby()
		1: _draw_adventure()
		2: _draw_dungeon()
		3: _draw_arena()
		4: _draw_tower()
		5: _draw_codex()
	if battle: _draw_battle_overlay()
	else: _draw_bottom_nav()
	if notice_time > 0: _draw_notice()

func _draw_backdrop() -> void:
	for i in range(16):
		var t := float(i) / 15.0
		draw_rect(Rect2(0, i * 57, W, 58), Color(0.025 + t * 0.035, 0.065 + t * 0.075, 0.092 + t * 0.08, 1))
	# distant mountain silhouettes and warm horizon
	draw_colored_polygon(PackedVector2Array([Vector2(0,480),Vector2(155,360),Vector2(310,470),Vector2(480,325),Vector2(650,450),Vector2(840,340),Vector2(1050,470),Vector2(1280,330),Vector2(1600,475),Vector2(1600,760),Vector2(0,760)]), Color("203a43"))
	draw_colored_polygon(PackedVector2Array([Vector2(0,540),Vector2(190,430),Vector2(365,535),Vector2(555,410),Vector2(735,535),Vector2(920,430),Vector2(1120,555),Vector2(1320,420),Vector2(1600,540),Vector2(1600,770),Vector2(0,770)]), Color("172f37"))
	# castle towers
	for x in [90, 230, 1330, 1460]:
		draw_rect(Rect2(x, 350, 34, 225), Color("14272d"))
		draw_colored_polygon(PackedVector2Array([Vector2(x-10,350),Vector2(x+17,310),Vector2(x+44,350)]), Color("14272d"))
		for wy in range(385, 535, 42): draw_rect(Rect2(x+12,wy,10,18), Color("d4aa63",0.35))
	# foreground platform
	draw_colored_polygon(PackedVector2Array([Vector2(0,690),Vector2(190,644),Vector2(465,680),Vector2(700,630),Vector2(970,672),Vector2(1210,630),Vector2(1600,690),Vector2(1600,900),Vector2(0,900)]), Color("172b31"))
	for i in range(11):
		var x := float(i * 171)
		draw_line(Vector2(x,712),Vector2(x+105,712),Color("b5945c",0.12),2)
	# soft stars / motes
	for i in range(34):
		var x := fposmod(float(i*277+43), W)
		var y := fposmod(float(i*139+67), 500.0)
		draw_circle(Vector2(x,y), 1.2 + float(i%3)*0.45, Color(0.86,0.76,0.54,0.24))
	# vignette bars
	draw_rect(Rect2(0,0,W,115),Color(0.025,0.04,0.05,0.45))
	draw_rect(Rect2(0,790,W,110),Color(0.025,0.035,0.045,0.70))

func _draw_topbar() -> void:
	_draw_panel(Rect2(24,18,1552,82), Color(0.055,0.085,0.095,0.90), GOLD, 0.65)
	_draw_text("ASHEN CROWN", 52, 52, 25, GOLD)
	_draw_text("모험가 12", 54, 78, 14, MUTED)
	_draw_text("계정 Lv. 18", 251, 53, 17, PALE)
	_draw_text("EXP", 254, 76, 12, MUTED)
	draw_rect(Rect2(296,65,112,7),Color("34454a")); draw_rect(Rect2(296,65,72,7),AQUA)
	_draw_text("💎  %d" % rubies, 1165, 53, 19, Color("c7a9f2"))
	_draw_text("◈  %s" % _number(gold), 1350, 53, 19, GOLD)
	_draw_text("⚙", 1510, 59, 25, PALE)

func _draw_lobby() -> void:
	_draw_text("여명의 성채", 76, 165, 33, PALE)
	_draw_text("제국의 새벽 · 평화가 머무는 마지막 요새", 78, 194, 16, MUTED)
	_draw_text("진형  ·  균형 진형", 1334, 150, 16, GOLD)
	_draw_hero(490, 565, 1.05, 0)
	_draw_hero(690, 528, 1.15, 1)
	_draw_hero(900, 515, 1.2, 2)
	_draw_hero(1100, 535, 1.12, 3)
	_draw_hero(1275, 568, 0.98, 4)
	# compact character labels
	for i in range(5):
		var x: float = [490.0,690.0,900.0,1100.0,1275.0][i]
		_draw_panel(Rect2(x-65,645,130,62), Color(0.045,0.07,0.078,0.88), Color("85744e"), 0.45)
		_draw_text(HEROES[i].name, x, 670, 17, PALE, true)
		_draw_text("Lv. 30  ·  ★★★★★", x, 695, 12, GOLD, true)
	_draw_text("원정대 편성  5 / 5", 70, 738, 16, MUTED)
	_draw_action(Rect2(1320,695,210,66), "모험 출정", true)
	_draw_text("출정 준비 완료", 1425, 784, 13, MUTED, true)
	# quick mission ribbon
	_draw_panel(Rect2(66,220,270,104), Color("10252b",0.88), Color("678875"), 0.55)
	_draw_text("오늘의 임무", 88, 251, 17, GOLD)
	_draw_text("모험 1회 완료", 88, 281, 15, PALE)
	_draw_text("보상  50 루비", 88, 306, 13, MUTED)

func _draw_adventure() -> void:
	_draw_text("모험", 72, 158, 31, PALE)
	_draw_text("대륙을 탐험하고 새로운 영웅과 성장 재료를 만나자", 74, 188, 16, MUTED)
	_draw_region_map()
	_draw_panel(Rect2(1010,220,500,510), Color("101d23",0.91), GOLD, 0.68)
	_draw_text("1장  ·  잊혀진 숲", 1050, 270, 26, PALE)
	_draw_text("권장 전투력  2,400", 1053, 304, 16, MUTED)
	for i in range(3):
		var y := 350.0 + i*91
		_draw_panel(Rect2(1040,y,435,70), Color("1b2c32"), Color("8f805d"), 0.38)
		_draw_text("1 - %02d" % (stage+i), 1062, y+28, 18, GOLD)
		_draw_text(["숲의 입구","고요한 오솔길","고대의 제단"][i], 1150, y+27, 17, PALE)
		_draw_text("★★★", 1150, y+52, 13, Color("d8b967"))
		_draw_text("도전  ›", 1400, y+43, 16, AQUA, true)
	_draw_action(Rect2(1280,665,196,48), "전투 시작", true)

func _draw_dungeon() -> void:
	_draw_text("요일 던전", 72, 158, 31, PALE)
	_draw_text("매일 달라지는 시련을 돌파하고 영웅 진화 재료를 모아", 74, 188, 16, MUTED)
	_draw_hero(425,555,1.0,2)
	_draw_hero(595,570,0.92,4)
	_draw_panel(Rect2(860,220,650,500), Color("101d23",0.91), GOLD, 0.68)
	_draw_text("오늘의 개방 던전", 900, 270, 25, PALE)
	var names := ["불의 원소 던전", "빛의 원소 던전", "골드 던전"]
	var cols := [Color("d47b4b"), Color("e1c66b"), Color("c9a852")]
	for i in range(3):
		var y := 315.0 + 110*i
		_draw_panel(Rect2(900,y,568,88), Color("1c2b31"), Color("867854"), 0.4)
		draw_circle(Vector2(944,y+44),22,Color(cols[i],0.18))
		draw_circle(Vector2(944,y+44),11,cols[i])
		_draw_text(names[i], 990, y+37, 18, PALE)
		_draw_text("초급  ·  입장 열쇠 1개", 990, y+63, 13, MUTED)
		_draw_text("입장  ›", 1396, y+52, 15, AQUA, true)

func _draw_arena() -> void:
	_draw_text("결투장", 72, 158, 31, PALE)
	_draw_text("다른 모험가와 자동 전투로 실력을 겨루자", 74, 188, 16, MUTED)
	_draw_panel(Rect2(72,228,470,480), Color("101d23",0.91), GOLD, 0.62)
	_draw_text("이번 시즌", 112, 278, 20, GOLD)
	_draw_text("은빛 리그  II", 112, 326, 28, PALE)
	_draw_text("시즌 종료까지  12일", 112, 360, 15, MUTED)
	_draw_text("현재 점수", 112, 438, 15, MUTED)
	_draw_text("1,240", 112, 494, 48, PALE)
	_draw_text("순위  #2,418", 112, 532, 17, AQUA)
	_draw_action(Rect2(112,600,330,58), "대전 상대 찾기", true)
	_draw_panel(Rect2(580,228,930,480), Color("101d23",0.91), GOLD, 0.62)
	_draw_text("오늘의 도전자", 622, 278, 20, PALE)
	for i in range(3):
		var y := 310.0+i*115
		_draw_panel(Rect2(620,y,850,90), Color("1c2b31"), Color("867854"), 0.4)
		_draw_avatar(Vector2(670,y+45),[Color("cf8667"),Color("8699b9"),Color("b185c8")][i],31)
		_draw_text(["별을걷는자","검은깃털","라스트호프"][i], 724, y+36, 18, PALE)
		_draw_text("전투력  %s" % ["12,850","11,970","10,440"][i], 724, y+64, 14, MUTED)
		_draw_text("도전  ›", 1370, y+51, 16, AQUA, true)

func _draw_tower() -> void:
	_draw_text("무한의 탑", 72, 158, 31, PALE)
	_draw_text("한 층씩 정복하며 끝없는 시련과 보상을 마주하자", 74, 188, 16, MUTED)
	# dramatic tower silhouette
	draw_colored_polygon(PackedVector2Array([Vector2(300,680),Vector2(410,330),Vector2(500,330),Vector2(545,265),Vector2(590,330),Vector2(675,330),Vector2(790,680)]), Color("192a31"))
	for y in range(380,650,65):
		draw_line(Vector2(365,y),Vector2(720,y),Color("b99a60",0.42),3)
	for x in [435,510,585,660]: draw_rect(Rect2(x,405,22,35),Color("d9ae67",0.35))
	_draw_text("현재 최고 기록", 938, 254, 17, MUTED)
	_draw_text("제  %d 층" % selected_floor, 940, 315, 42, PALE)
	_draw_panel(Rect2(900,354,580,210), Color("101d23",0.88), GOLD, 0.58)
	_draw_text("이번 층의 보상", 938, 402, 17, GOLD)
	_draw_text("무지개 원소  × 3", 938, 447, 21, PALE)
	_draw_text("영웅 강화석  × 5", 938, 486, 17, MUTED)
	_draw_text("시련의 탑  ·  5인 파티 자동 전투", 938, 531, 14, MUTED)
	_draw_action(Rect2(1120,608,360,66), "도전하기", true)

func _draw_battle_overlay() -> void:
	# live battlefield panel and clear visual focus, using the same party silhouettes
	_draw_panel(Rect2(42,124,1516,636),Color(0.035,0.055,0.062,0.94),GOLD,0.82)
	_draw_text("1장  ·  잊혀진 숲",82,168,18,PALE)
	_draw_text("WAVE  %d / 3" % wave,1510,168,18,GOLD,true)
	_draw_text("라운드 %d" % (turns+1),800,207,17,MUTED,true)
	for i in range(5):
		var x := 330.0+i*150
		_draw_hero(x,600,0.76,i)
		_draw_panel(Rect2(x-56,615,112,48),Color("0c171c",0.91),Color("8e7850"),0.5)
		_draw_text(HEROES[i].name,x,636,13,PALE,true)
		draw_rect(Rect2(x-43,646,86,6),Color("583e40")); draw_rect(Rect2(x-43,646,86.0*float(player_hp)/100.0,6),Color("b95e55"))
	for i in range(3):
		var x := 930.0+i*155
		_draw_hero(x,530,0.88, [3,1,2][i])
		# dark aura frames enemies as foes
		draw_circle(Vector2(x,320),58,Color(0.4,0.12,0.14,0.15))
		_draw_panel(Rect2(x-57,552,114,48),Color("211b20",0.95),Color("a45c54"),0.72)
		_draw_text(["숲의 망령","고블린 대장","숲의 망령"][i],x,573,13,PALE,true)
		draw_rect(Rect2(x-43,582,86,7),Color("4a3436")); draw_rect(Rect2(x-43,582,86.0*float(enemy_hp)/100.0,7),Color("b94b45"))
	# top right battle controls
	_draw_action(Rect2(1320,184,88,42),"2배속" if speed_two else "1배속",false)
	_draw_action(Rect2(1416,184,104,42),"자동 ON" if auto_battle else "자동 OFF",false)
	# skill strip
	_draw_panel(Rect2(64,682,1472,62),Color("0c171c",0.96),GOLD,0.75)
	_draw_text("영웅 스킬",94,720,16,GOLD)
	for i in range(4):
		var x := 300.0+i*185
		_draw_panel(Rect2(x,689,162,48),Color(["4b3840","37384c","394747","484032"][i]),Color(["c27b6c","a392db","7ec6bb","dfbe72"][i]),0.58)
		_draw_text(["불새 강림","전광석화","죽음의 일격","치유의 선율"][i],x+81,720,15,PALE,true)
	_draw_action(Rect2(1240,686,250,52),"스킬 사용  ▶",true)
func _load_state() -> void:
	if not FileAccess.file_exists("user://save.json"): return
	var f := FileAccess.open("user://save.json",FileAccess.READ)
	if not f: return
	var data = JSON.parse_string(f.get_as_text())
	if data is Dictionary:
		gold = int(data.get("gold",gold)); rubies = int(data.get("rubies",rubies))
		selected_hero = clampi(int(data.get("hero",selected_hero)),0,HEROES.size()-1)
		selected_floor = int(data.get("floor",selected_floor))
		screen = clampi(int(data.get("screen",screen)),0,5)

func _draw_codex() -> void:
	_draw_text("영웅 도감", 72, 158, 31, PALE)
	_draw_text("영웅의 이야기와 역할, 스킬을 살펴보자", 74, 188, 16, MUTED)
	# roster strip
	_draw_panel(Rect2(72,218,535,510), Color("101d23",0.89), GOLD, 0.62)
	_draw_text("보유 영웅  5 / 24", 105, 264, 18, PALE)
	for i in range(5):
		var x: float = 117.0+(i%3)*151
		var y: float = 310.0+floor(float(i)/3.0)*173
		var active := selected_hero == i
		_draw_panel(Rect2(x-8,y-13,126,151), Color("354c50") if active else Color("1a2a30"), GOLD if active else Color("777152"), 0.7 if active else 0.35)
		_draw_avatar(Vector2(x+53,y+49),HEROES[i].color,33)
		_draw_text(HEROES[i].name, x+53, y+108, 16, PALE, true)
		_draw_text("★★★★★", x+53, y+133, 12, GOLD, true)
	# character card
	var h = HEROES[selected_hero]
	_draw_panel(Rect2(650,218,858,510), Color("101d23",0.90), GOLD, 0.62)
	_draw_hero(823,525,1.08,selected_hero)
	_draw_text(h.title, 968, 280, 15, GOLD)
	_draw_text(h.name, 968, 325, 34, PALE)
	_draw_text("★  ★  ★  ★  ★    ·    %s" % h.role, 970, 359, 16, h.color)
	_draw_text("공격력    %d" % h.atk, 970, 409, 16, PALE)
	_draw_text("생명력    %d" % h.hp, 1160, 409, 16, PALE)
	draw_rect(Rect2(970,430,465,1),Color("bda469",0.35))
	_draw_text("고유 스킬", 970, 470, 15, GOLD)
	_draw_text(h.skill, 970, 507, 22, PALE)
	_draw_text(h.desc, 970, 548, 16, MUTED)
	_draw_action(Rect2(970,642,220,48), "성장 정보", false)
	_draw_action(Rect2(1206,642,230,48), "진형에 배치", true)

func _draw_region_map() -> void:
	var regions := ["모험의 숲","달빛 광산","작열하는 사막","잊힌 묘지","고대 유적","눈보라 산맥","마계" ]
	var colors := [Color("3f7c62"),Color("82715a"),Color("b97d4b"),Color("776d80"),Color("9f865b"),Color("78a5b3"),Color("875573")]
	for i in range(7):
		var x := 90.0 + i*122
		var y := 300.0 + sin(float(i)*0.88)*54
		var rect := Rect2(x,y,108,242)
		_draw_panel(rect, Color(colors[i].r*0.45,colors[i].g*0.45,colors[i].b*0.45,0.95), GOLD if i==0 else Color("817951"), 0.75 if i==0 else 0.32)
		draw_circle(Vector2(x+54,y+74),35,Color(colors[i],0.36))
		draw_circle(Vector2(x+54,y+74),19,colors[i])
		_draw_text("✦" if i==0 else "◆", x+54,y+82,20,PALE,true)
		_draw_text(regions[i],x+54,y+143,14,PALE,true)
		_draw_text("열림" if i==0 else "잠김",x+54,y+174,12,AQUA if i==0 else MUTED,true)
		if i<6: draw_line(Vector2(x+110,y+121),Vector2(x+126,y+121),GOLD,3)

func _draw_bottom_nav() -> void:
	draw_rect(Rect2(0,794,W,106),Color(0.025,0.04,0.05,0.89))
	draw_line(Vector2(0,794),Vector2(W,794),Color(GOLD,0.55),2)
	var labels := ["성채","모험","던전","결투장","무한의 탑","영웅 도감"]
	var symbols := ["⌂","⚔","✦","♜","♙","◉"]
	for i in range(6):
		var x := 144.0+i*262
		var active := screen == i
		if active:
			_draw_panel(Rect2(x-77,804,154,78),Color("26383b"),GOLD,0.7)
		_draw_text(symbols[i],x,841,24,GOLD if active else MUTED,true)
		_draw_text(labels[i],x,868,14,PALE if active else MUTED,true)

func _draw_hero(x: float, ground: float, scale: float, index: int) -> void:
	var h = HEROES[index]
	var s := scale
	# cast shadow
	_draw_oval(Vector2(x,ground+3*s),Vector2(60*s,13*s),Color(0,0,0,0.38))
	# cape and boots
	draw_colored_polygon(PackedVector2Array([Vector2(x-28*s,ground-140*s),Vector2(x+28*s,ground-143*s),Vector2(x+47*s,ground-45*s),Vector2(x+9*s,ground-54*s),Vector2(x-45*s,ground-46*s)]),Color(h.color.r*0.63,h.color.g*0.57,h.color.b*0.68))
	_draw_round_rect(Rect2(x-35*s,ground-70*s,27*s,60*s),Color("343b42"),7*s)
	_draw_round_rect(Rect2(x+8*s,ground-70*s,27*s,60*s),Color("343b42"),7*s)
	# torso armor
	draw_colored_polygon(PackedVector2Array([Vector2(x-35*s,ground-151*s),Vector2(x+35*s,ground-151*s),Vector2(x+43*s,ground-75*s),Vector2(x,ground-58*s),Vector2(x-42*s,ground-77*s)]),Color(h.color))
	_draw_round_rect(Rect2(x-19*s,ground-197*s,38*s,38*s),Color("e4bf91"),8*s)
	# hair / helmet and face
	draw_circle(Vector2(x,ground-205*s),26*s,Color("d7b37f"))
	draw_colored_polygon(PackedVector2Array([Vector2(x-25*s,ground-209*s),Vector2(x-20*s,ground-235*s),Vector2(x-4*s,ground-247*s),Vector2(x+18*s,ground-236*s),Vector2(x+27*s,ground-210*s),Vector2(x+12*s,ground-220*s),Vector2(x-11*s,ground-219*s)]),Color("d9d5c8") if index==0 else Color(h.color.r*0.75,h.color.g*0.63,h.color.b*0.55))
	draw_circle(Vector2(x-9*s,ground-204*s),2.4*s,Color("292e32")); draw_circle(Vector2(x+9*s,ground-204*s),2.4*s,Color("292e32"))
	# armor trim, sword, glints
	draw_line(Vector2(x-31*s,ground-143*s),Vector2(x+31*s,ground-143*s),Color("f0d78d"),3*s)
	if index in [0,2,3]:
		draw_line(Vector2(x+38*s,ground-145*s),Vector2(x+74*s,ground-258*s),Color("d7e4dc"),5*s)
		draw_line(Vector2(x+33*s,ground-154*s),Vector2(x+48*s,ground-148*s),GOLD,6*s)
	else:
		draw_circle(Vector2(x+48*s,ground-135*s),11*s,Color(h.color,0.74))

func _draw_avatar(center: Vector2, color: Color, radius: float) -> void:
	draw_circle(center,radius+5,Color("10191e")); draw_circle(center,radius,color)
	draw_circle(center+Vector2(0,-radius*0.20),radius*0.53,Color("f0d1a7"))
	draw_colored_polygon(PackedVector2Array([center+Vector2(-radius*0.52,-radius*0.15),center+Vector2(-radius*0.36,-radius*0.72),center+Vector2(radius*0.15,-radius*0.8),center+Vector2(radius*0.6,-radius*0.34),center+Vector2(radius*0.37,-radius*0.44),center+Vector2(-radius*0.2,-radius*0.38)]),Color("342b30"))
	draw_circle(center+Vector2(-radius*0.19,0),1.6,Color("283038")); draw_circle(center+Vector2(radius*0.19,0),1.6,Color("283038"))

func _draw_notice() -> void:
	_draw_panel(Rect2(500,710,600,64),Color("101a1d",0.97),GOLD,0.8)
	_draw_text(notice,800,750,18,PALE,true)

func _draw_panel(rect: Rect2, fill: Color, edge: Color, alpha: float) -> void:
	_draw_round_rect(rect,fill,10)
	draw_rect(Rect2(rect.position.x+2,rect.position.y+2,rect.size.x-4,1),Color(1,1,1,0.08))
	draw_rect(Rect2(rect.position.x,rect.position.y,rect.size.x,rect.size.y),Color(edge,alpha),false,1.4)

func _draw_action(rect: Rect2, label: String, primary: bool) -> void:
	var fill := Color("886a3c") if primary else Color("203239")
	var edge := GOLD if primary else Color("829390")
	_draw_panel(rect,fill,edge,0.85)
	_draw_text(label,rect.position.x+rect.size.x/2,rect.position.y+rect.size.y/2+6,17,PALE,true)

func _draw_round_rect(rect: Rect2, color: Color, radius: float) -> void:
	draw_rect(rect,color)
	draw_rect(Rect2(rect.position.x+radius,rect.position.y-1,rect.size.x-radius*2,rect.size.y+2),color)
	draw_rect(Rect2(rect.position.x-1,rect.position.y+radius,rect.size.x+2,rect.size.y-radius*2),color)
	draw_circle(rect.position+Vector2(radius,radius),radius,color)
	draw_circle(rect.position+Vector2(rect.size.x-radius,radius),radius,color)
	draw_circle(rect.position+Vector2(radius,rect.size.y-radius),radius,color)
	draw_circle(rect.position+Vector2(rect.size.x-radius,rect.size.y-radius),radius,color)

func _draw_oval(center: Vector2, size: Vector2, color: Color) -> void:
	var points := PackedVector2Array()
	for i in range(28):
		var angle := TAU*float(i)/28.0
		points.append(center+Vector2(cos(angle)*size.x,sin(angle)*size.y))
	draw_colored_polygon(points,color)

func _draw_text(text: String, x: float, y: float, size: int, color: Color, centered := false) -> void:
	var pos := Vector2(x,y)
	if centered:
		draw_string(FONT,pos,text,HORIZONTAL_ALIGNMENT_CENTER,-1,size,color)
	else:
		draw_string(FONT,pos,text,HORIZONTAL_ALIGNMENT_LEFT,-1,size,color)

func _number(n: int) -> String:
	var raw := str(n)
	var out := ""
	for i in range(raw.length()):
		if i > 0 and (raw.length()-i)%3 == 0: out += ","
		out += raw[i]
	return out

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch and event.pressed: _handle_tap(event.position)
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT: _handle_tap(event.position)

func _handle_tap(point: Vector2) -> void:
	var scale: float = min(get_viewport_rect().size.x/W,get_viewport_rect().size.y/H)
	var offset: Vector2 = (get_viewport_rect().size-Vector2(W,H)*scale)/2.0
	var p: Vector2 = (point-offset)/scale
	if battle:
		if Rect2(1310,170,108,70).has_point(p): speed_two = not speed_two
		elif Rect2(1410,170,120,70).has_point(p): auto_battle = not auto_battle
		else: _use_skill()
		queue_redraw()
		return
	if p.y > 795:
		var target := clampi(int((p.x-13)/262),0,5)
		screen = target; battle = false; _save_state(); queue_redraw(); return
	if screen == 5 and Rect2(109,297,420,330).has_point(p):
		var col := int((p.x-109)/151); var row := int((p.y-297)/173)
		var ix := row*3+col
		if ix >= 0 and ix < HEROES.size(): selected_hero = ix; _save_state()
	elif screen == 0 and Rect2(1300,680,245,110).has_point(p):
		screen=1; _start_battle()
	elif screen == 1 and (Rect2(1260,650,240,80).has_point(p) or Rect2(1030,330,450,300).has_point(p)):
		_start_battle()
	elif screen == 2 and Rect2(1300,290,180,370).has_point(p): _start_battle()
	elif screen == 3 and (Rect2(1080,570,400,100).has_point(p) or p.x > 1300): _start_battle()
	elif screen == 4 and Rect2(1100,590,390,100).has_point(p): _start_battle()
	elif screen == 4 and p.y < 350 and p.x > 850:
		selected_floor = min(selected_floor+1,100)
	queue_redraw()

func _start_battle() -> void:
	battle = true
	battle_clock = 0.0
	wave = 1
	enemy_hp = 100
	player_hp = 100
	turns = 0
	_set_notice("전투 시작! 적의 약점을 노려")

func _use_skill() -> void:
	if not battle: return
	turns += 1
	enemy_hp -= 32 if turns % 3 == 0 else 20
	if enemy_hp <= 0:
		wave += 1
		if wave > 3:
			battle = false; gold += 450; rubies += 5; _set_notice("승리! 골드 450 · 루비 5 획득"); _save_state()
		else: enemy_hp = 100; _set_notice("%d 라운드 시작" % wave)
	else:
		player_hp -= 8
		if player_hp <= 0:
			battle = false; _set_notice("패배… 영웅을 성장시켜 다시 도전하자")
	queue_redraw()

func _set_notice(text: String) -> void:
	notice = text; notice_time = 2.4

func _save_state() -> void:
	var file := FileAccess.open("user://save.json",FileAccess.WRITE)
	if file: file.store_string(JSON.stringify({"screen":screen,"hero":selected_hero,"gold":gold,"rubies":rubies,"floor":selected_floor}))
