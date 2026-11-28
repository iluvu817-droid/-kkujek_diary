/* =========================================================
   끄적다꾸 v2 — 손그림 도감 (doodles.js)
   64x64 viewBox · 크림빛 채색 + 갈색 외곽선
   ========================================================= */
(function () {
  'use strict';

  var INK = '#4A3F35';

  function S(inner, w) {
    return '<g fill="none" stroke="' + INK + '" stroke-width="' + (w || 2.6) +
      '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g>';
  }

  /* ---------------- 손그림 42종 ---------------- */
  var DOODLES = {
    house: {
      label: '집',
      kw: ['집에서', '집에', '집앞', '집 앞', '우리집', '우리 집', '집들이', '집', '귀가', '하우스'],
      svg: S('<path d="M8 33L32 12l24 21" fill="#F6BFC6"/>' +
        '<path d="M15 30v22a2 2 0 0 0 2 2h30a2 2 0 0 0 2-2V30" fill="#FCEFD6"/>' +
        '<rect x="27" y="40" width="10" height="14" rx="2" fill="#E8B98C"/>' +
        '<circle cx="21" cy="35" r="3.2" fill="#FFFDF6"/>' +
        '<circle cx="43" cy="35" r="3.2" fill="#FFFDF6"/>' +
        '<path d="M8 33L32 12l24 21"/>')
    },
    bus: {
      label: '버스',
      kw: ['버스에서', '버스타고', '버스 타고', '버스를', '버스', '급행', '광역'],
      svg: S('<rect x="9" y="12" width="46" height="32" rx="8" fill="#F7D06B"/>' +
        '<rect x="14" y="18" width="14" height="10" rx="2.5" fill="#FFFDF6"/>' +
        '<rect x="36" y="18" width="14" height="10" rx="2.5" fill="#FFFDF6"/>' +
        '<path d="M13 34h38" stroke-width="2"/>' +
        '<circle cx="20" cy="46" r="5" fill="#FFFDF6"/>' +
        '<circle cx="44" cy="46" r="5" fill="#FFFDF6"/>' +
        '<circle cx="17" cy="38" r="2" fill="' + INK + '" stroke="none"/>')
    },
    bike: {
      label: '자전거',
      kw: ['자전거', '자출', '라이딩', '페달'],
      svg: S('<circle cx="15" cy="43" r="10"/>' +
        '<circle cx="49" cy="43" r="10"/>' +
        '<path d="M15 43l11-17h11l12 17M26 26h13M49 43L37 26"/>' +
        '<path d="M36 26l3-7h6M21 21h8" stroke-width="2.3"/>' +
        '<circle cx="15" cy="43" r="2.6" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="49" cy="43" r="2.6" fill="' + INK + '" stroke="none"/>')
    },
    plant: {
      label: '화분',
      kw: ['화분', '식물', '다육', '물주기', '화초'],
      svg: S('<path d="M22 39h20l-3 16H25l-3-16z" fill="#D79A72"/>' +
        '<path d="M20 39h24" stroke-width="3"/>' +
        '<path d="M32 39V21"/>' +
        '<path d="M32 31c-9 0-13-4-13-10 7-1 13 3 13 10z" fill="#9CC69B"/>' +
        '<path d="M32 27c9 0 13-4 13-10-7-1-13 3-13 10z" fill="#B9D8A8"/>' +
        '<path d="M32 22c0-5 2-8 5-9 2 4 1 8-5 9z" fill="#9CC69B"/>')
    },
    alarm: {
      label: '알람',
      kw: ['알람', '기상', '일어나', '늦잠', '출근 준비', '아침에'],
      svg: S('<circle cx="23" cy="17" r="5.2" fill="#F6BFC6"/>' +
        '<circle cx="41" cy="17" r="5.2" fill="#F6BFC6"/>' +
        '<circle cx="32" cy="34" r="17" fill="#FFFDF6"/>' +
        '<path d="M32 25v9l6 4" stroke-width="2.5"/>' +
        '<circle cx="26" cy="38" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="38" cy="38" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<path d="M16 51l-4 6M48 51l4 6" stroke-width="3"/>')
    },
    laundry: {
      label: '빨래',
      kw: ['빨래', '세탁', '건조', '널기', '빨랫감'],
      svg: S('<path d="M13 34h38l-4 17H17l-4-17z" fill="#EBD7B8"/>' +
        '<path d="M13 34h38" stroke-width="3"/>' +
        '<path d="M21 34c-2-9 4-13 11-13s13 4 11 13" fill="#CFE0F0"/>' +
        '<circle cx="26" cy="30" r="2.2" fill="#F3C3C3" stroke="none"/>' +
        '<path d="M17 41h4M19 45h3" stroke="#C9A98F" stroke-width="2"/>' +
        '<circle cx="48" cy="22" r="3.4" fill="#E7EDF3"/>' +
        '<circle cx="53" cy="16" r="2.4" fill="#E7EDF3"/>')
    },
    broom: {
      label: '청소',
      kw: ['청소', '빗자루', '걸레', '정리', '대청소', '설거지', '분리수거'],
      svg: S('<path d="M46 10L28 36" stroke="#C9A98F" stroke-width="4.2"/>' +
        '<path d="M28 36l-15 16 17-3 9-11H28z" fill="#F7D06B"/>' +
        '<path d="M17 44l-6 12M24 46l-4 12M31 46l-2 11" stroke-width="2.1"/>' +
        '<path d="M50 14l4-3M52 20l4-1" stroke="#F7D06B" stroke-width="2.4"/>')
    },
    pot: {
      label: '찌개',
      kw: ['찌개', '국', '탕', '냄비', '된장찌개', '김치찌개', '부대찌개'],
      svg: S('<path d="M11 29h42v9c0 9-8 16-21 16S11 47 11 38v-9z" fill="#B9B2AB"/>' +
        '<ellipse cx="32" cy="29" rx="21" ry="5" fill="#D9D2CB"/>' +
        '<path d="M20 21c0-4 3-4 3-8M32 19c0-4 3-4 3-8M44 21c0-4 3-4 3-8" stroke="#CFC6BD" stroke-width="2.3"/>' +
        '<circle cx="25" cy="37" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="39" cy="37" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M28 42c1.6 2 6.4 2 8 0"/>' +
        '<path d="M9 34h-4M55 34h4" stroke-width="2.3"/>')
    },
    kimbap: {
      label: '김밥',
      kw: ['김밥', '주먹밥', '롤', '분식'],
      svg: S('<circle cx="25" cy="37" r="13" fill="' + INK + '"/>' +
        '<circle cx="25" cy="37" r="10" fill="#FFF9EA" stroke-width="1.6"/>' +
        '<circle cx="22" cy="33" r="2" fill="#E8A07A" stroke="none"/>' +
        '<circle cx="29" cy="35" r="1.8" fill="#8FB98A" stroke="none"/>' +
        '<circle cx="24" cy="41" r="1.8" fill="#F1C04E" stroke="none"/>' +
        '<circle cx="46" cy="23" r="10" fill="' + INK + '"/>' +
        '<circle cx="46" cy="23" r="7.4" fill="#FFF9EA" stroke-width="1.4"/>' +
        '<circle cx="44" cy="20" r="1.6" fill="#E8A07A" stroke="none"/>' +
        '<path d="M50 32l3-3M53 26l3-1" stroke="#C9B79B" stroke-width="2"/>')
    },
    wine: {
      label: '와인',
      kw: ['와인', '술', '한잔', '한 잔', '맥주', '소주', '건배'],
      svg: S('<path d="M23 11h18v10c0 6-4 10-9 10s-9-4-9-10V11z" fill="#FBE9EC"/>' +
        '<path d="M23 15h18v6c0 6-4 10-9 10s-9-4-9-10v-6z" fill="#B8424C"/>' +
        '<path d="M32 31v14M23 51h18" stroke-width="2.6"/>' +
        '<path d="M27 8v3M37 8v3" stroke-width="1.8"/>')
    },
    pill: {
      label: '약',
      kw: ['약 먹', '약국', '영양제', '비타민', '감기약', '진통제', '약 챙', '약먹', '처방', '약'],
      svg: S('<g transform="rotate(-32 30 30)">' +
        '<rect x="14" y="22" width="32" height="16" rx="8" fill="#F8D9DE"/>' +
        '<path d="M30 22v16" stroke-width="2.2"/></g>' +
        '<circle cx="45" cy="47" r="8" fill="#FFFDF6"/>' +
        '<path d="M41 47h8" stroke-width="2.4"/>')
    },
    coin: {
      label: '동전',
      kw: ['동전', '용돈', '저금', '적립', '월급', '돈', '수입', '지출'],
      svg: S('<circle cx="24" cy="32" r="13" fill="#F7D06B"/>' +
        '<circle cx="24" cy="32" r="9.4"/>' +
        '<path d="M19 28l2.5 8 2.5-5 2.5 5 2.5-8" stroke-width="2"/>' +
        '<circle cx="45" cy="41" r="10" fill="#FBE28E"/>' +
        '<path d="M41 38l2 7 2-4 2 4 2-7" stroke-width="1.8"/>')
    },
    mountain: {
      label: '등산',
      kw: ['등산', '산행', '산에', '봉우리', '트레킹', '하이킹'],
      svg: S('<path d="M4 51l17-28 10 16 8-12 21 24H4z" fill="#B9D8A8"/>' +
        '<path d="M21 23l6 10-4 2-3-1 1-11z" fill="#FFFDF6"/>' +
        '<path d="M41 30V11" stroke-width="2.4"/>' +
        '<path d="M41 11l12 4-12 4z" fill="#F7D06B"/>' +
        '<circle cx="51" cy="18" r="4.6" fill="#FBE28E"/>' +
        '<path d="M4 51h56" stroke-width="2.4"/>')
    },
    cookie: {
      label: '쿠키',
      kw: ['쿠키', '과자', '간식', '초콜릿', '베이커리', '빵', '디저트'],
      svg: S('<circle cx="32" cy="33" r="18" fill="#EBCB9A"/>' +
        '<circle cx="25" cy="26" r="2.6" fill="#6B4A33" stroke="none"/>' +
        '<circle cx="38" cy="29" r="2.6" fill="#6B4A33" stroke="none"/>' +
        '<circle cx="30" cy="40" r="2.6" fill="#6B4A33" stroke="none"/>' +
        '<circle cx="41" cy="40" r="2.1" fill="#6B4A33" stroke="none"/>' +
        '<path d="M43 20c1.5-3 5-4 7-2.5" stroke-width="2.2"/>')
    },
    coffee: {
      label: '커피',
      kw: ['커피', '라떼', '아메리카노', '카페', '모카', '에스프레소', '아이스', '카페인'],
      svg: S('<rect x="19" y="16" width="26" height="7" rx="3.5" fill="#E8C9A8"/>' +
        '<path d="M22 23h20l-2.5 29h-15L22 23z" fill="#FFF6E4"/>' +
        '<path d="M33 16V7" stroke="#E08A80" stroke-width="3"/>' +
        '<path d="M33 7l4 1.5" stroke="#E08A80" stroke-width="3"/>' +
        '<circle cx="28" cy="33" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="36" cy="33" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M29.5 38c1.6 2 3.4 2 5 0"/>' +
        '<path d="M28 45h8" stroke="#E8C9A8" stroke-width="2"/>')
    },
    dumbbell: {
      label: '운동',
      kw: ['운동', '헬스', '근력', '덤벨', '요가', '필라테스', '홈트', '스트레칭'],
      svg: S('<path d="M22 32h20" stroke-width="5"/>' +
        '<rect x="9" y="21" width="8" height="22" rx="3" fill="#CFE0F0"/>' +
        '<rect x="47" y="21" width="8" height="22" rx="3" fill="#CFE0F0"/>' +
        '<rect x="17" y="25" width="6" height="14" rx="2" fill="#A9C6E0"/>' +
        '<rect x="41" y="25" width="6" height="14" rx="2" fill="#A9C6E0"/>')
    },
    baby: {
      label: '아기',
      kw: ['아기', '애기', '육아', '기저귀', '분유', '수유', '이유식', '아가', '낮잠'],
      svg: S('<circle cx="32" cy="34" r="17" fill="#FCE8D5"/>' +
        '<circle cx="26" cy="32" r="2" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="38" cy="32" r="2" fill="' + INK + '" stroke="none"/>' +
        '<path d="M28 39c2.2 2.4 5.8 2.4 8 0" stroke-width="2.2"/>' +
        '<path d="M23 20c-2.5-4 1.5-7 5-5" stroke="#C9A98F" stroke-width="2.4"/>' +
        '<circle cx="21" cy="38" r="3" fill="#F7C3C8" stroke="none"/>' +
        '<circle cx="43" cy="38" r="3" fill="#F7C3C8" stroke="none"/>')
    },
    laptop: {
      label: '노트북',
      kw: ['노트북', '컴퓨터', '작업', '재택', '회의', '업무', '블로그', '글쓰기', '원고'],
      svg: S('<rect x="12" y="14" width="40" height="26" rx="3.5" fill="#DCE6EE"/>' +
        '<path d="M8 45h48l-4 6H12l-4-6z" fill="#C6D4E0"/>' +
        '<path d="M26 35h12" stroke-width="2.4"/>' +
        '<circle cx="20" cy="23" r="2" fill="#9BBEDB" stroke="none"/>' +
        '<path d="M34 38h14" stroke-width="1.6"/>')
    },
    cake: {
      label: '케이크',
      kw: ['케이크', '생일', '기념일', '파티', '케이크', '축하'],
      svg: S('<path d="M14 31h36v16a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V31z" fill="#F6D9C0"/>' +
        '<path d="M14 31c6-6 12 4 18-2s12 4 18-2v6H14z" fill="#F8B8C2"/>' +
        '<path d="M14 39h36" stroke="#E8B98C" stroke-width="2"/>' +
        '<path d="M26 22v-6M38 22v-6" stroke-width="2.2"/>' +
        '<circle cx="26" cy="14" r="3" fill="#F7D06B"/>' +
        '<circle cx="38" cy="14" r="3" fill="#F7D06B"/>')
    },
    running: {
      label: '러닝',
      kw: ['러닝', '달리기', '조깅', '뛰기', '마라톤', '유모차런', '산책런', '한 바퀴'],
      svg: S('<path d="M8 41h31l8-6 7 3v6a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-3z" fill="#F7D06B"/>' +
        '<path d="M13 41c4-5 8-5 12 0M27 41c3-3.5 6-3.5 9 0" stroke-width="2"/>' +
        '<path d="M5 33l7-2M3 41l6-1" stroke="#F3C3C3" stroke-width="2.6"/>' +
        '<path d="M46 46l6 3" stroke-width="2"/>')
    },
    moon: {
      label: '잠',
      kw: ['잠', '수면', '숙면', '쿨쿨', '잠들', '자는', '밤', '새벽'],
      svg: S('<path d="M31 10a21 21 0 1 0 0 42 23 23 0 0 1 0-42z" fill="#F6E3A1"/>' +
        '<path d="M44 15h9l-9 9h9" stroke="#B9A15A" stroke-width="2.2"/>' +
        '<path d="M43 32h6l-6 6h6" stroke="#B9A15A" stroke-width="1.8"/>')
    },
    rice: {
      label: '밥',
      kw: ['밥', '점심', '저녁', '식사', '아침밥', '국수', '라면', '한 끼', '한끼'],
      svg: S('<path d="M11 30h42c0 12.5-9.5 20-21 20S11 42.5 11 30z" fill="#FBF3E6"/>' +
        '<path d="M11 30h42" stroke-width="2.6"/>' +
        '<path d="M19 30c1.5-7 6-10 13-10s11.5 3 13 10" fill="#FFFDF6"/>' +
        '<path d="M50 25l7 2M50 31h7" stroke="#8B6A4F" stroke-width="2.4"/>')
    },
    heart: {
      label: '하트',
      kw: [],
      svg: S('<path d="M32 52S10 40 10 25.5A10.5 10.5 0 0 1 32 19a10.5 10.5 0 0 1 22 6.5C54 40 32 52 32 52z" fill="#F3C3C3"/>')
    },
    star: {
      label: '별',
      kw: [],
      svg: S('<path d="M32 8l7.6 15.2L56 25.6 44 37.4l2.8 16.4L32 45.8 17.2 53.8 20 37.4 8 25.6l16.4-2.4L32 8z" fill="#FBE28E"/>')
    },
    flower: {
      label: '꽃',
      kw: ['꽃', '꽃집', '봄', '벚꽃'],
      svg: S('<circle cx="32" cy="20" r="7.5" fill="#F3C3C3"/>' +
        '<circle cx="44" cy="30" r="7.5" fill="#F3C3C3"/>' +
        '<circle cx="39" cy="44" r="7.5" fill="#F3C3C3"/>' +
        '<circle cx="25" cy="44" r="7.5" fill="#F3C3C3"/>' +
        '<circle cx="20" cy="30" r="7.5" fill="#F3C3C3"/>' +
        '<circle cx="32" cy="32" r="6.5" fill="#FBE28E"/>')
    },
    cloud: {
      label: '구름',
      kw: ['구름', '흐림', '흐린', '먹구름'],
      svg: S('<path d="M14 41c-5 0-8-3.4-8-7.4S9 26 14 26c0-7 6-11.5 12-11.5 5 0 9 2.6 10.5 7 2.2-3.4 6.4-4.4 9.4-2 4 2 5.6 6.6 4.2 9.6 3.4 0 6 3 6 6.8S53 41 49 41H14z" fill="#E7EDF3"/>' +
        '<circle cx="24" cy="33" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="38" cy="33" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<path d="M27 37c1.8 2 5.2 2 7 0"/>')
    },
    rainbow: {
      label: '무지개',
      kw: ['무지개', '비 갠', '맑아짐'],
      svg: S('<path d="M10 47a22 22 0 0 1 44 0" stroke="#F3C3C3" stroke-width="5"/>' +
        '<path d="M17 47a15 15 0 0 1 30 0" stroke="#F7D06B" stroke-width="5"/>' +
        '<path d="M24 47a8 8 0 0 1 16 0" stroke="#B9D8A8" stroke-width="5"/>' +
        '<circle cx="10" cy="49" r="3" fill="#FFFDF6"/>' +
        '<circle cx="54" cy="49" r="3" fill="#FFFDF6"/>')
    },
    rabbit: {
      label: '토끼',
      kw: ['토끼', '토깽이'],
      svg: S('<ellipse cx="32" cy="37" rx="15" ry="14" fill="#FFFDF6"/>' +
        '<path d="M22 25c-3-10-1-15 3-15s5 7 4 14" fill="#FFFDF6"/>' +
        '<path d="M42 25c3-10 1-15-3-15s-5 7-4 14" fill="#FFFDF6"/>' +
        '<circle cx="27" cy="35" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="37" cy="35" r="1.8" fill="' + INK + '" stroke="none"/>' +
        '<path d="M30 40l2 1.6 2-1.6" stroke-width="1.8"/>' +
        '<circle cx="23" cy="41" r="2.6" fill="#F9C9CE" stroke="none"/>' +
        '<circle cx="41" cy="41" r="2.6" fill="#F9C9CE" stroke="none"/>')
    },
    cat: {
      label: '고양이',
      kw: ['고양이', '냥이', '냥'],
      svg: S('<path d="M18 26l-2-11 10 5M46 26l2-11-10 5" fill="#F6D9C0"/>' +
        '<circle cx="32" cy="36" r="15" fill="#F6D9C0"/>' +
        '<circle cx="26" cy="34" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="38" cy="34" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M30 39h4M32 39v2" stroke-width="1.8"/>' +
        '<path d="M12 36h-5M12 41h-4M52 36h5M52 41h4" stroke-width="1.8"/>')
    },
    leaf: {
      label: '잎',
      kw: ['나뭇잎', '낙엽', '가을', '산책'],
      svg: S('<path d="M14 50c0-18 12-32 36-36 2 22-12 36-30 36H14z" fill="#CFE3D4"/>' +
        '<path d="M18 46c8-10 16-16 26-20"/>')
    },
    pencil: {
      label: '연필',
      kw: ['연필', '끄적', '메모', '필기', '다꾸'],
      svg: S('<g transform="rotate(38 32 32)">' +
        '<rect x="26" y="6" width="12" height="36" rx="1.5" fill="#F7D06B"/>' +
        '<path d="M26 42L32 57 38 42z" fill="#F8E7C6"/>' +
        '<path d="M29 50.5L32 57 35 50.5z" fill="' + INK + '"/>' +
        '<rect x="26" y="3" width="12" height="5" rx="2" fill="#F3C3C3"/>' +
        '<path d="M26 42h12" stroke-width="1.8"/></g>')
    },
    book: {
      label: '책',
      kw: ['책', '독서', '그림책', '읽기', '동화', '서점'],
      svg: S('<path d="M10 18c6-3 14-3 22 2v28c-8-5-16-5-22-2V18z" fill="#FFFDF6"/>' +
        '<path d="M54 18c-6-3-14-3-22 2v28c8-5 16-5 22-2V18z" fill="#FFFDF6"/>' +
        '<path d="M32 20v28"/>' +
        '<path d="M16 27h10M16 33h10M38 27h10M38 33h10" stroke="#C9B79B" stroke-width="2"/>')
    },
    music: {
      label: '음악',
      kw: ['음악', '노래', '플레이리스트', '듣기', '멜론', '앨범'],
      svg: S('<path d="M26 45V17l19-5v28" stroke-width="2.6"/>' +
        '<ellipse cx="21" cy="46" rx="6" ry="4.6" fill="#D7D3EA"/>' +
        '<ellipse cx="40" cy="41" rx="6" ry="4.6" fill="#D7D3EA"/>')
    },
    sun: {
      label: '해',
      kw: ['맑음', '화창', '햇살', '쨍', '햇빛'],
      svg: S('<circle cx="32" cy="32" r="12" fill="#FBE28E"/>' +
        '<path d="M32 7v6M32 51v6M7 32h6M51 32h6M14 14l4.5 4.5M45.5 45.5L50 50M50 14l-4.5 4.5M18.5 45.5L14 50" stroke="#E9B94E" stroke-width="3"/>')
    },
    umbrella: {
      label: '우산',
      kw: ['우산', '비', '장마', '소나기', '폭우'],
      svg: S('<path d="M32 12c-13 0-24 9-24 20 5-4 11-4 16 0 5-4 11-4 16 0 5-4 11-4 16 0 0-11-11-20-24-20z" fill="#F3C3C3"/>' +
        '<path d="M32 12v3"/>' +
        '<path d="M32 32v14a6 6 0 0 0 12 0" stroke-width="2.8"/>')
    },
    gift: {
      label: '선물',
      kw: ['선물', '택배', '박스', '언박싱', '도착'],
      svg: S('<rect x="12" y="26" width="40" height="27" rx="3" fill="#F3C3C3"/>' +
        '<path d="M12 34h40M32 26v27" stroke-width="2.4"/>' +
        '<path d="M32 26c-8 0-12-3-12-7s7-5 12 7z" fill="#FBE28E"/>' +
        '<path d="M32 26c8 0 12-3 12-7s-7-5-12 7z" fill="#FBE28E"/>')
    },
    sparkle: {
      label: '반짝',
      kw: [],
      svg: S('<path d="M25 8l4.6 12.4L42 25l-12.4 4.6L25 42l-4.6-12.4L8 25l12.4-4.6L25 8z" fill="#F7D06B"/>' +
        '<path d="M46 34l2.4 6 6 2.4-6 2.4-2.4 6-2.4-6-6-2.4 6-2.4 2.4-6z" fill="#CFE0F0"/>')
    },
    culture: {
      label: '문센',
      kw: ['문센', '문화센터', '키리키', '원데이', '수업', '어린이집', '등원', '하원', '학원'],
      svg: S('<path d="M25 22c0-6 3-10 7-10s7 4 7 10" stroke-width="2.4"/>' +
        '<rect x="15" y="21" width="34" height="33" rx="9" fill="#F3C3C3"/>' +
        '<path d="M15.6 31.5c5 4.5 10.6 6.5 16.4 6.5s11.4-2 16.4-6.5" stroke-width="2.3"/>' +
        '<rect x="24.5" y="38" width="15" height="9.5" rx="3.5" fill="#FBE28E"/>' +
        '<circle cx="32" cy="42.8" r="2" fill="#E08A80" stroke="none"/>' +
        '<path d="M18 51h3M43 51h3" stroke-width="3" stroke-linecap="round"/>')
    },
    tree: {
      label: '트리',
      kw: ['크리스마스', '성탄', '산타', '트리'],
      svg: S('<rect x="29" y="49" width="6" height="8" rx="2" fill="#C9A98F"/>' +
        '<path d="M32 27l17 19H15L32 27z" fill="#B9D8A8"/>' +
        '<path d="M32 17l13.5 15H18.5L32 17z" fill="#9CC69B"/>' +
        '<path d="M32 8l9.5 12H22.5L32 8z" fill="#B9D8A8"/>' +
        '<path d="M32 2l1.8 3.6 3.8.5-2.8 2.7.7 3.8L32 10.8l-3.5 1.8.7-3.8L26.4 6.1l3.8-.5L32 2z" fill="#FBE28E"/>' +
        '<circle cx="27" cy="26" r="2.2" fill="#F3C3C3" stroke="none"/>' +
        '<circle cx="38" cy="29.5" r="2.2" fill="#F7D06B" stroke="none"/>' +
        '<circle cx="30" cy="36" r="2.2" fill="#CFE0F0" stroke="none"/>' +
        '<circle cx="41" cy="40" r="2.2" fill="#F3C3C3" stroke="none"/>' +
        '<circle cx="24" cy="42" r="2" fill="#FFFDF6" stroke="none"/>')
    },
    balloon: {
      label: '풍선',
      kw: ['풍선', '몬스터', '벌룬', '파티'],
      svg: S('<ellipse cx="23" cy="22" rx="9.5" ry="11" fill="#F3C3C3"/>' +
        '<path d="M23 33.2l-2.2 3.6h4.4L23 33.2z" fill="#F3C3C3"/>' +
        '<path d="M23 37c-3 6 3 8 0 14" stroke-width="1.8"/>' +
        '<ellipse cx="19.3" cy="17.5" rx="2.1" ry="3.3" fill="#FFFDF6" stroke="none" opacity=".8"/>' +
        '<ellipse cx="42" cy="18" rx="8.5" ry="10" fill="#FBE28E"/>' +
        '<path d="M42 28.2l-2 3.2h4l-2-3.2z" fill="#FBE28E"/>' +
        '<path d="M42 31.6c3 6-3 9 0 15" stroke-width="1.8"/>' +
        '<ellipse cx="39" cy="13.5" rx="1.9" ry="3" fill="#FFFDF6" stroke="none" opacity=".8"/>')
    },
    bottle: {
      label: '분유',
      kw: ['분유', '젖병', '수유', '이유식', '낮잠', '분유통', '모유'],
      svg: S('<path d="M27 11c0-5 2-8 5-8s5 3 5 8v3H27v-3z" fill="#F6D9C0"/>' +
        '<rect x="23" y="13" width="18" height="7" rx="3.5" fill="#F3C3C3"/>' +
        '<rect x="17" y="20" width="30" height="34" rx="9" fill="#FFFDF6"/>' +
        '<path d="M17 34h30v11a9 9 0 0 1-9 9H26a9 9 0 0 1-9-9V34z" fill="#FBE7C9"/>' +
        '<path d="M40 26h5M40 31h5" stroke-width="1.8"/>' +
        '<path d="M32 47c-3.2-2.1-5.2-3.6-5.2-6.1a2.7 2.7 0 0 1 5.2-1.2 2.7 2.7 0 0 1 5.2 1.2c0 2.5-2 4-5.2 6.1z" fill="#F3C3C3" opacity=".9"/>')
    },
    camera: {
      label: '사진',
      kw: ['사진', '인생네컷', '카메라', '네컷', '찍', '셀카'],
      svg: S('<path d="M22 20l3.5-6h13l3.5 6z" fill="#CFE0F0"/>' +
        '<rect x="44" y="14" width="8" height="6" rx="2.5" fill="#F7D06B"/>' +
        '<rect x="8" y="20" width="48" height="30" rx="7" fill="#CFE0F0"/>' +
        '<circle cx="32" cy="35" r="10" fill="#FFFDF6"/>' +
        '<circle cx="32" cy="35" r="6" fill="#A9C6E0"/>' +
        '<circle cx="29.4" cy="32.4" r="1.7" fill="#FFFDF6" stroke="none"/>' +
        '<circle cx="14.5" cy="27" r="2.2" fill="#FFFDF6" stroke="none"/>')
    }
  };

  /* 순서 있는 키 (자동 배치 풀) */
  var ORDER = ['star', 'heart', 'sparkle', 'flower', 'leaf', 'cloud', 'sun', 'moon',
    'rabbit', 'cat', 'rainbow', 'coffee', 'cookie', 'music', 'pencil'];

  /* ---------------- 원터치 톡 8종 ---------------- */
  var TONES = [
    { id: 'coffee', label: '커피', icon: 'coffee' },
    { id: 'bus', label: '버스', icon: 'bus' },
    { id: 'laptop', label: '노트북', icon: 'laptop' },
    { id: 'rice', label: '밥', icon: 'rice' },
    { id: 'cake', label: '케이크', icon: 'cake' },
    { id: 'running', label: '러닝', icon: 'running' },
    { id: 'dumbbell', label: '운동', icon: 'dumbbell' },
    { id: 'moon', label: '잠', icon: 'moon' }
  ];

  /* ---------------- 작은 인물 4종 (80x92) ---------------- */
  var AVATARS = {
    bob: {
      label: '단발',
      svg: '<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 92c1-15 12-23 28-23s27 8 28 23" fill="#CFE0F0"/>' +
        '<path d="M38 68c1 4 1 4 2 6 1-2 1-2 2-6" fill="#FCE8D5"/>' +
        '<circle cx="40" cy="44" r="21" fill="#FCE8D5"/>' +
        '<path d="M19 45c0-15 9-25 21-25s21 10 21 25c0 4-1 6-2 8 1-9-2-14-6-16-5 3-24 3-30-1-3 3-4 8-3 17-1-2-1-4-1-8z" fill="#5A4B41"/>' +
        '<circle cx="33" cy="45" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="47" cy="45" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M36 51c2 2 6 2 8 0" stroke-width="1.7"/>' +
        '<circle cx="27" cy="50" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/>' +
        '<circle cx="53" cy="50" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/></g>'
    },
    rabbit: {
      label: '토끼',
      svg: '<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 92c1-15 12-23 28-23s27 8 28 23" fill="#F3C3C3"/>' +
        '<path d="M40 66c2 6-8 8-8 2 2-2 5-3 8-2z" fill="#F3C3C3"/>' +
        '<path d="M28 24c-5-13-3-20 3-20s6 9 5 18" fill="#FFFDF6"/>' +
        '<path d="M52 24c5-13 3-20-3-20s-6 9-5 18" fill="#FFFDF6"/>' +
        '<circle cx="40" cy="46" r="20" fill="#FFFDF6"/>' +
        '<circle cx="33" cy="44" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="47" cy="44" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M36 50c2 2 6 2 8 0" stroke-width="1.7"/>' +
        '<circle cx="28" cy="50" r="3.2" fill="#F9C9CE" stroke="none"/>' +
        '<circle cx="52" cy="50" r="3.2" fill="#F9C9CE" stroke="none"/></g>'
    },
    curl: {
      label: '곱슬',
      svg: '<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 92c1-15 12-23 28-23s27 8 28 23" fill="#F6D9C0"/>' +
        '<path d="M38 68c1 4 1 4 2 6 1-2 1-2 2-6" fill="#FCE8D5"/>' +
        '<path d="M18 44c-3-16 8-26 22-26s25 10 22 26c-2 6-4 8-6 10 2-6 1-10-2-13-4 4-24 5-30 0-3 3-4 7-3 13-1-2-3-4-3-10z" fill="#4A3B33"/>' +
        '<circle cx="40" cy="45" r="19" fill="#FCE8D5"/>' +
        '<circle cx="24" cy="36" r="4" fill="#4A3B33" stroke="none"/>' +
        '<circle cx="32" cy="31" r="4" fill="#4A3B33" stroke="none"/>' +
        '<circle cx="48" cy="31" r="4" fill="#4A3B33" stroke="none"/>' +
        '<circle cx="56" cy="36" r="4" fill="#4A3B33" stroke="none"/>' +
        '<circle cx="34" cy="47" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="47" cy="47" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M37 52c2 2 5 2 7 0" stroke-width="1.7"/>' +
        '<circle cx="29" cy="52" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/>' +
        '<circle cx="52" cy="52" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/></g>'
    },
    plain: {
      label: '기본',
      svg: '<g fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 92c1-15 12-23 28-23s27 8 28 23" fill="#E8EEF4"/>' +
        '<path d="M38 68c1 4 1 4 2 6 1-2 1-2 2-6" fill="#FCE8D5"/>' +
        '<circle cx="40" cy="44" r="20" fill="#FCE8D5"/>' +
        '<path d="M20 42c0-14 9-23 20-23s20 9 20 23c0 0-7-8-20-8s-20 8-20 8z" fill="#4A3B33"/>' +
        '<circle cx="33" cy="45" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<circle cx="47" cy="45" r="1.9" fill="' + INK + '" stroke="none"/>' +
        '<path d="M36 51c2 2 6 2 8 0" stroke-width="1.7"/>' +
        '<circle cx="27" cy="50" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/>' +
        '<circle cx="53" cy="50" r="3" fill="#F7C3C8" stroke="none" opacity=".85"/></g>'
    }
  };

  /* ---------------- 키워드 매칭 ---------------- */
  function matchDoodles(text, limit) {
    var t = String(text || '').toLowerCase();
    var hits = [];
    Object.keys(DOODLES).forEach(function (id) {
      var best = 0;
      var kw = DOODLES[id].kw || [];
      for (var i = 0; i < kw.length; i++) {
        var k = kw[i];
        if (k && t.indexOf(k) !== -1 && k.length > best) best = k.length;
      }
      if (best) hits.push({ id: id, score: best });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    var out = [];
    for (var j = 0; j < hits.length && out.length < (limit || 6); j++) {
      if (out.indexOf(hits[j].id) === -1) out.push(hits[j].id);
    }
    return out;
  }

  function svg(id, size, cls) {
    var d = DOODLES[id] || DOODLES.star;
    return '<svg viewBox="0 0 64 64" width="' + (size || 64) + '" height="' + (size || 64) + '"' +
      (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true" focusable="false">' + d.svg + '</svg>';
  }

  function rawSvg(id) {
    var d = DOODLES[id] || DOODLES.star;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">' + d.svg + '</svg>';
  }

  function avatarSvg(kind, size) {
    var a = AVATARS[kind] || AVATARS.plain;
    return '<svg viewBox="0 0 80 94" width="' + (size || 80) + '" height="' + Math.round((size || 80) * 94 / 80) + '" aria-hidden="true" focusable="false">' + a.svg + '</svg>';
  }

  function rawAvatar(kind) {
    var a = AVATARS[kind] || AVATARS.plain;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 94" width="80" height="94">' + a.svg + '</svg>';
  }

  window.KD = {
    DOODLES: DOODLES,
    ORDER: ORDER,
    TONES: TONES,
    AVATARS: AVATARS,
    match: matchDoodles,
    svg: svg,
    rawSvg: rawSvg,
    avatarSvg: avatarSvg,
    rawAvatar: rawAvatar,
    INK: INK
  };
})();
