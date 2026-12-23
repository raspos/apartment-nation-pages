// Transcribed observations. Table names, coverage and equations in docs/birth.ko.md.
window.BIRTH_SOURCES=[
  ['서울연구원 · Developing Transport Infrastructure in Seoul, 표 1','https://seoulsolution.kr/sites/default/files/gettoknowus/Developing%20Transport%20Infrastructure%20in%20Seoul_2017_Chang%20Yi.pdf#page=7'],
  ['서울연구원 · 지표로 본 서울 변천, 주택보급률','https://data.si.re.kr/data-seoul/지표로-본-서울-변천-2010/349'],
  ['서울시 · 서울도시기본계획 자료집 2, 표 6-3 주택유형','https://urban.seoul.go.kr/UpisArchive/DATA/PWEB/STATIC/3_re_report.pdf#page=126'],
  ['서울연구원 · Coping with Exploding Housing Demand, 3~5장','https://www.seoulsolution.kr/sites/default/files/gettoknowus/2018-BR-02_Coping%20with%20Exploding%20Housing%20Demand.pdf#page=70'],
  ['1963.4.18 경향신문 좌담 · 국토계획 논문 주 41','https://www.kpaj.or.kr/_PR/view/?aidx=8850&bidx=665'],
  ['1970.8.20 조선일보 여의도 시범아파트 입주자 모집공고 · 서울기록원 128쪽','https://archives.seoul.go.kr/upload/contents/2023/1127/143530883.pdf#page=67'],
  ['1971.10.19 여의도 시범아파트 전경 · 서울역사박물관, 공공누리 1유형','https://museum.seoul.go.kr/archive/archiveNew/NR_archiveView.do?ctgryId=CTGRY740&fileId=H-TRNS-54394-741&fileSn=300&type=B&upperNodeId=CTGRY741'],
  ['통계청 · 최근 20년간 수도권 인구이동과 향후 인구전망, 1970~2020 구성비','https://mods.go.kr/boardDownload.es?bid=205&list_no=383417&seq=1#page=19'],
  ['국가기록원 · 주택 건설과 200만 호 공급 대책','https://theme.archives.go.kr/next/koreaOfRecord/makeHome.do'],
  ['국가기록원 · 1기 신도시 조성','https://theme.archives.go.kr/next/govpo/detail.do?policySeq=317'],
  ['Eurostat · Housing in Europe 2026, house or flat','https://ec.europa.eu/eurostat/web/interactive-publications/housing-2026'],
  ['국가기록원 · 마포아파트 항공사진 CET0035584','https://theme.archives.go.kr/next/education2010/house03.do'],
  ['서울역사박물관 · 여의도 시범아파트 분양안내서','https://museum.seoul.go.kr/www/board/NR_boardView.do?bbsCd=1026&seq=20220314170544933&sso=ok']
]
window.BIRTH_DATA={
 // Seoul by historical boundaries [year, population, households, dwelling stock].
 city:[[1960,2445402,446874,275436],[1970,5433198,1096871,600367],[1980,8364379,1849324,968133],[1990,10612577,2820292,1430981]],
 // Census stock [year, dwellings, apartments]. Not new construction counts.
 mix:[[1980,968133,183846],[1985,1176162,306398],[1990,1430981,502501],[1995,1688111,716251],[2000,1916537,974910]],
 // Capital region residents as a percentage of South Korea's population. 2020 publication.
 capital:[[1970,28.3],[1980,35.5],[1990,42.8],[2000,46.3]],
 // The historical ratio was calculated by subtracting scarcity from 100 for 1966.
 supply:[1966,50],
 // Persons by dwelling type (Eurostat), not Korea's private households.
 flat:{year:2025,EU:48,Spain:65,Latvia:65},
 newTowns:[1989,1996,292000]
}
