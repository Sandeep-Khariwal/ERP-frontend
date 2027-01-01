// =====================================================================
//  DESIGN : Certificate + Academic Marksheet (Mid-Term / Single Term)
//  Royal Navy Blue, Gold & Red Theme — Exact Photo Replica
// =====================================================================

export const generateMidTermMarksheet5 = (data: any) => {
  const getOverallGrade = (percentage: number) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B+";
    if (percentage >= 60) return "B";
    if (percentage >= 50) return "C";
    if (percentage >= 40) return "D";
    return "E";
  };

  const marksList = data.marks ?? [];
  const totalMax =
    Number(data.allsubjecttotal) ||
    marksList.reduce((acc: number, m: any) => acc + Number(m.maxMarks || 100), 0);
  const totalObtained =
    Number(data.totalMarks) ||
    marksList.reduce(
      (acc: number, m: any) => acc + Number(m.obtained_marks || 0),
      0
    );

  const percentageNum =
    data.percentage !== undefined && data.percentage !== null
      ? Number(data.percentage)
      : totalMax > 0
      ? (totalObtained / totalMax) * 100
      : 0;

  const overallGrade = data.overallGrade || getOverallGrade(percentageNum);
  const resultStatus = (
    data.status || (percentageNum >= 33 ? "PASS" : "FAIL")
  ).toUpperCase();
  const isPass = resultStatus === "PASS";

  const instituteName =
    data.instituteName ||
    "EDUSTART RN COMPUTER AND VOCATIONAL TRAINING INSTITUTE PRIVATE LIMITED";
  const certificateId =
    data.certificateId || data.enrolment || data.rollNumber || "EDU-RN-2026-001";
  const courseDuration = data.duration || data.session || "6 Months";
  const relationLabel = data.relationLabel || "S/O";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Certificate & Marksheet - ${data.studentName || "Student"}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 4mm;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #ffffff;
    color: #0b2c5e;
  }

  .cert-outer {
    width: 100%;
    min-height: 287mm;
    background: #fff;
    border: 4px solid #c9921e;
    padding: 4px;
    position: relative;
    display: flex;
    flex-direction: column;
  }

  .cert-inner {
    flex: 1;
    border: 2px solid #0b2c5e;
    position: relative;
    overflow: hidden;
    background: linear-gradient(180deg, #ffffff 0%, #fffdf6 55%, #ffffff 100%);
    display: flex;
    flex-direction: column;
  }

  .serif {
    font-family: 'Georgia', 'Times New Roman', serif;
  }

  .sans {
    font-family: Arial, Helvetica, sans-serif;
  }
</style>
</head>
<body>

<div class="cert-outer">
  <div class="cert-inner">

    <!-- TOP LEFT CORNER SWOOSH -->
    <svg viewBox="0 0 220 140" style="position:absolute; top:0; left:0; width:195px; height:125px; z-index:0; pointer-events:none;">
      <path d="M0,0 L215,0 C145,18 68,58 0,130 Z" fill="#0b2c5e" />
      <path d="M0,122 C66,54 142,16 210,0 L220,0 C148,22 72,64 0,138 Z" fill="#e0a82e" />
      <path d="M0,0 L165,0 C110,16 52,48 0,102 Z" fill="#133d7c" />
    </svg>

    <!-- TOP RIGHT CORNER SWOOSH -->
    <svg viewBox="0 0 220 140" style="position:absolute; top:0; right:0; width:195px; height:125px; z-index:0; pointer-events:none;">
      <path d="M220,0 L5,0 C75,18 152,58 220,130 Z" fill="#0b2c5e" />
      <path d="M220,122 C154,54 78,16 10,0 L0,0 C72,22 148,64 220,138 Z" fill="#e0a82e" />
      <path d="M220,0 L55,0 C110,16 168,48 220,102 Z" fill="#133d7c" />
    </svg>

    <!-- MAIN CONTENT -->
    <div style="position:relative; z-index:1; padding: 14px 20px 10px 20px; flex:1; display:flex; flex-direction:column;">

      <!-- TOP HEADER: ISO BADGE | CENTER LOGO | GOVT BADGE -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:4px;">

        <!-- LEFT: ISO CERTIFIED BADGE (STATIC) -->
        <div style="width:115px; display:flex; flex-direction:column; align-items:center; flex-shrink:0;">
          <svg viewBox="0 0 110 125" style="width:94px; height:106px;">
            <polygon points="32,80 18,122 36,112 45,123 52,85" fill="#9c1414" />
            <polygon points="78,80 92,122 74,112 65,123 58,85" fill="#b31b1b" />
            <circle cx="55" cy="48" r="44" fill="#d49b24" />
            <circle cx="55" cy="48" r="40" fill="#f3cb5f" stroke="#9e6d10" stroke-width="1.5" />
            <circle cx="55" cy="48" r="34" fill="#4e1810" />
            <text x="55" y="40" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold" font-family="Georgia, serif">ISO</text>
            <text x="55" y="53" text-anchor="middle" fill="#ffe699" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">Certified</text>
            <text x="55" y="65" text-anchor="middle" fill="#fff" font-size="9.5" font-family="Arial, sans-serif">Institute</text>
            <text x="55" y="75" text-anchor="middle" fill="#f3cb5f" font-size="8">★ ★ ★</text>
          </svg>
        </div>

        <!-- CENTER: INSTITUTE LOGO -->
        <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding-top:2px;">
          <div style="display:flex; align-items:center; justify-content:center; gap:6px;">
            <!-- Left Laurel Arc -->
            <svg viewBox="0 0 36 80" style="width:28px; height:64px;">
              <path d="M30,74 C10,58 8,24 28,6" fill="none" stroke="#c9921e" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="14" cy="20" rx="6" ry="3" transform="rotate(-35 14 20)" fill="#d4a024"/>
              <ellipse cx="10" cy="34" rx="6" ry="3" transform="rotate(-15 10 34)" fill="#c9921e"/>
              <ellipse cx="11" cy="49" rx="6" ry="3" transform="rotate(10 11 49)" fill="#d4a024"/>
              <ellipse cx="18" cy="63" rx="6" ry="3" transform="rotate(32 18 63)" fill="#c9921e"/>
            </svg>

            ${
              data.instituteLogo
                ? `<div style="width:74px; height:74px; border-radius:50%; border:3px solid #c9921e; background:#fff; overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.18);">
                    <img src="${data.instituteLogo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:contain;" />
                  </div>`
                : `<div style="width:74px; height:74px; border-radius:50%; background:#a80e0e; border:3px solid #f5d061; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                    <span class="sans" style="color:#fff; font-size:28px; font-weight:900; letter-spacing:1px;">RN</span>
                  </div>`
            }

            <!-- Right Laurel Arc -->
            <svg viewBox="0 0 36 80" style="width:28px; height:64px; transform:scaleX(-1);">
              <path d="M30,74 C10,58 8,24 28,6" fill="none" stroke="#c9921e" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="14" cy="20" rx="6" ry="3" transform="rotate(-35 14 20)" fill="#d4a024"/>
              <ellipse cx="10" cy="34" rx="6" ry="3" transform="rotate(-15 10 34)" fill="#c9921e"/>
              <ellipse cx="11" cy="49" rx="6" ry="3" transform="rotate(10 11 49)" fill="#d4a024"/>
              <ellipse cx="18" cy="63" rx="6" ry="3" transform="rotate(32 18 63)" fill="#c9921e"/>
            </svg>
          </div>
        </div>

        <!-- RIGHT: GOVT RECOGNIZED BADGE (STATIC) -->
        <div style="width:115px; display:flex; flex-direction:column; align-items:center; flex-shrink:0;">
          <svg viewBox="0 0 110 125" style="width:94px; height:106px;">
            <polygon points="32,80 18,122 36,112 45,123 52,85" fill="#9c1414" />
            <polygon points="78,80 92,122 74,112 65,123 58,85" fill="#b31b1b" />
            <circle cx="55" cy="48" r="44" fill="#c9921e" />
            <circle cx="55" cy="48" r="39" fill="#f7da79" stroke="#a67210" stroke-width="1.5" />
            <text x="55" y="34" text-anchor="middle" fill="#2c1e05" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">Get Govt.</text>
            <text x="55" y="47" text-anchor="middle" fill="#2c1e05" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">Recognized</text>
            <text x="55" y="59" text-anchor="middle" fill="#2c1e05" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">Certificate</text>
            <text x="55" y="72" text-anchor="middle" fill="#8f5d00" font-size="9">★ ★ ★</text>
          </svg>
        </div>

      </div>

      <!-- INSTITUTE TITLE BLOCK -->
      <div style="text-align:center; margin-top:-6px;">
        <div class="sans" style="font-size:28px; font-weight:900; color:#a80e0e; letter-spacing:2px; line-height:1.05; text-transform:uppercase;">
          ${data.shortName || "EDUSTART"}
        </div>
        <div class="sans" style="font-size:19px; font-weight:900; color:#0b2c5e; line-height:1.15; letter-spacing:0.3px; text-transform:uppercase; margin-top:2px;">
          ${instituteName}
        </div>
        <div style="display:flex; align-items:center; justify-content:center; gap:10px; margin-top:4px;">
          <div style="height:1.5px; width:75px; background:#c9921e;"></div>
          <div class="serif" style="font-size:13px; font-style:italic; font-weight:bold; color:#0b2c5e;">
            ${data.tagline || "Skill Today... Success Tomorrow..."}
          </div>
          <div style="height:1.5px; width:75px; background:#c9921e;"></div>
        </div>
      </div>

      <!-- GOLD RIBBON: CERTIFICATE OF ACHIEVEMENT -->
      <div style="position:relative; display:flex; align-items:center; justify-content:center; margin:12px auto 10px auto; width:94%;">
        <div style="width:26px; height:28px; background:linear-gradient(135deg,#c9921e,#9e6b0b); clip-path:polygon(0 0, 100% 0, 100% 100%, 0 100%, 42% 50%); margin-right:-10px; margin-top:12px;"></div>
        <div class="serif" style="
          flex:1;
          max-width:520px;
          text-align:center;
          background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 50%, #c98f12 100%);
          border-top:2px solid #9e6b0b;
          border-bottom:2px solid #9e6b0b;
          padding:7px 18px;
          font-size:21px;
          font-weight:bold;
          color:#0b2c5e;
          letter-spacing:1.2px;
          box-shadow:0 3px 6px rgba(0,0,0,0.18);
          position:relative;
          z-index:2;
        ">
          ${data.examName ? `${data.examName.toUpperCase()} CERTIFICATE` : "CERTIFICATE OF ACHIEVEMENT"}
        </div>
        <div style="width:26px; height:28px; background:linear-gradient(135deg,#9e6b0b,#c9921e); clip-path:polygon(0 0, 100% 0, 58% 50%, 100% 100%, 0 100%); margin-left:-10px; margin-top:12px;"></div>
      </div>

      <!-- STUDENT CERTIFICATION SECTION (3 COLUMNS) -->
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin:6px 0 12px 0;">

        <!-- LEFT: GRADUATION CAP EMBLEM (STATIC) -->
        <div style="width:140px; flex-shrink:0; text-align:center;">
          <svg viewBox="0 0 150 135" style="width:136px; height:122px;">
            <path d="M40,95 C14,76 16,32 45,15" fill="none" stroke="#c9921e" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M110,95 C136,76 134,32 105,15" fill="none" stroke="#c9921e" stroke-width="3.5" stroke-linecap="round"/>
            <ellipse cx="26" cy="30" rx="7" ry="3.5" transform="rotate(-35 26 30)" fill="#e0a82e"/>
            <ellipse cx="20" cy="48" rx="7" ry="3.5" transform="rotate(-12 20 48)" fill="#c9921e"/>
            <ellipse cx="22" cy="66" rx="7" ry="3.5" transform="rotate(14 22 66)" fill="#e0a82e"/>
            <ellipse cx="30" cy="83" rx="7" ry="3.5" transform="rotate(34 30 83)" fill="#c9921e"/>
            <ellipse cx="124" cy="30" rx="7" ry="3.5" transform="rotate(35 124 30)" fill="#e0a82e"/>
            <ellipse cx="130" cy="48" rx="7" ry="3.5" transform="rotate(12 130 48)" fill="#c9921e"/>
            <ellipse cx="128" cy="66" rx="7" ry="3.5" transform="rotate(-14 128 66)" fill="#e0a82e"/>
            <ellipse cx="120" cy="83" rx="7" ry="3.5" transform="rotate(-34 120 83)" fill="#c9921e"/>
            <!-- Cap -->
            <polygon points="75,26 112,41 75,56 38,41" fill="#0b2c5e" stroke="#e0a82e" stroke-width="1"/>
            <path d="M53,48 L53,64 C53,70 97,70 97,64 L97,48 L75,57 Z" fill="#133d7c"/>
            <line x1="106" y1="43" x2="106" y2="63" stroke="#e0a82e" stroke-width="2.5"/>
            <circle cx="106" cy="64" r="3" fill="#e0a82e"/>
            <!-- Scroll -->
            <g transform="rotate(-12 75 82)">
              <rect x="46" y="75" width="58" height="14" rx="5" fill="#f7da79" stroke="#a67210" stroke-width="1.2"/>
              <rect x="70" y="74" width="9" height="16" fill="#9c1414"/>
              <circle cx="48" cy="82" r="5" fill="#d4a024" stroke="#8a5e08" stroke-width="1"/>
            </g>
            <!-- Ribbon -->
            <path d="M12,102 Q75,86 138,102 L134,122 Q75,106 16,122 Z" fill="#f0c14b" stroke="#9e6b0b" stroke-width="1.5"/>
            <text x="75" y="109" text-anchor="middle" fill="#0b2c5e" font-size="11" font-weight="bold" font-family="Arial, sans-serif">Learn • Practice • Grow</text>
          </svg>
        </div>

        <!-- CENTER: STUDENT DETAILS -->
        <div style="flex:1; text-align:center; padding:0 6px;">
          <div class="serif" style="font-size:15px; font-style:italic; font-weight:bold; color:#0b2c5e;">
            This is to certify that
          </div>

          <div class="serif" style="
            font-size:27px;
            font-weight:bold;
            color:#a80e0e;
            margin:3px auto 2px auto;
            display:inline-block;
            border-bottom:1.5px solid #c9921e;
            padding:0 16px 2px 16px;
            line-height:1.15;
          ">
            ${data.studentName || "Student Name"}
          </div>

          <div class="sans" style="font-size:14px; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            ${relationLabel} : <span style="font-weight:600; color:#111;">${data.fName || "-"}</span>
          </div>

          <div class="serif" style="font-size:13.5px; font-style:italic; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            has successfully completed the course
          </div>

          <!-- GOLD COURSE PILL -->
          <div class="sans" style="
            margin:6px auto;
            display:inline-block;
            min-width:210px;
            padding:5px 26px;
            border-radius:25px;
            background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 55%, #cf9515 100%);
            border:1.5px solid #b57e0f;
            font-size:20px;
            font-weight:900;
            color:#0b2c5e;
            letter-spacing:1px;
            text-transform:uppercase;
            box-shadow:0 2px 4px rgba(0,0,0,0.12);
          ">
            ${data.batchName || data.courseName || "COURSE"}
          </div>

          <div class="serif" style="font-size:12.5px; font-style:italic; font-weight:bold; color:#0b2c5e; line-height:1.3;">
            from ${instituteName}.
          </div>

          <div class="sans" style="font-size:13px; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            Duration : ${courseDuration}
          </div>
        </div>

        <!-- RIGHT: STUDENT PHOTO -->
        <div style="width:128px; flex-shrink:0; display:flex; flex-direction:column; align-items:center;">
          <div style="
            width:118px;
            height:142px;
            border:3px solid #0b2c5e;
            border-radius:8px;
            overflow:hidden;
            background:#eef5fc;
            box-shadow:0 2px 6px rgba(0,0,0,0.18);
          ">
            ${
              data.photo
                ? `<img src="${data.photo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:cover;" />`
                : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:11px; color:#555;">PHOTO</div>`
            }
          </div>
        </div>

      </div>

      <!-- ACADEMIC MARKSHEET PILL HEADER -->
      <div style="text-align:center; margin-bottom:-13px; position:relative; z-index:3;">
        <div class="serif" style="
          display:inline-block;
          background:#0b2c5e;
          color:#f7da79;
          border:2.5px solid #e0a82e;
          border-radius:22px;
          padding:5px 38px;
          font-size:18px;
          font-weight:bold;
          letter-spacing:1.5px;
          box-shadow:0 2px 5px rgba(0,0,0,0.2);
        ">
          ACADEMIC MARKSHEET
        </div>
      </div>

      <!-- MARKS TABLE -->
      <div style="border:2.5px solid #c9921e; border-radius:10px; overflow:hidden; background:#fff;">
        <table class="sans" style="width:100%; border-collapse:collapse; font-size:14px;">
          <thead>
            <tr style="background:#0b2c5e; color:#ffffff;">
              <th style="padding:18px 14px 8px 14px; text-align:left; border-right:1px solid #d4b56a; width:52%;">Subject</th>
              <th style="padding:18px 10px 8px 10px; text-align:center; border-right:1px solid #d4b56a; width:22%;">Max Marks</th>
              <th style="padding:18px 10px 8px 10px; text-align:center; width:26%;">Obtained Marks</th>
            </tr>
          </thead>
          <tbody>
            ${marksList
              .map(
                (m: any, i: number) => `
              <tr style="background:${i % 2 === 0 ? "#ffffff" : "#fbf5e4"};">
                <td style="padding:7px 14px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; font-weight:bold; color:#111;">
                  ${m.subjectName || "-"}
                </td>
                <td style="padding:7px 10px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; font-weight:bold; color:#111;">
                  ${m.maxMarks ?? 100}
                </td>
                <td style="padding:7px 10px; border-top:1px solid #d4b56a; text-align:center; font-weight:bold; color:#0b2c5e;">
                  ${m.obtained_marks ?? "-"}
                </td>
              </tr>`
              )
              .join("")}

            <!-- TOTAL ROW -->
            <tr style="background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 100%); font-size:15px;">
              <td style="padding:8px 14px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; font-weight:900; text-align:center; color:#111;">
                Total
              </td>
              <td style="padding:8px 10px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:900; color:#111;">
                ${totalMax}
              </td>
              <td style="padding:8px 10px; border-top:2px solid #c9921e; text-align:center; font-weight:900; color:#0b2c5e;">
                ${totalObtained}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 4-COLUMN RESULT SUMMARY BOX -->
      <div class="sans" style="
        margin-top:12px;
        border:1.5px solid #d4b56a;
        border-radius:8px;
        background:#fffdf6;
        display:flex;
        overflow:hidden;
      ">
        <div style="flex:1; padding:8px 6px; text-align:center; border-right:1.5px solid #d4b56a;">
          <div style="font-size:12px; font-weight:bold; color:#111;">Percentage</div>
          <div style="font-size:21px; font-weight:900; color:#a80e0e; margin-top:2px;">
            ${percentageNum.toFixed(2)}%
          </div>
        </div>
        <div style="flex:0.85; padding:8px 6px; text-align:center; border-right:1.5px solid #d4b56a;">
          <div style="font-size:12px; font-weight:bold; color:#111;">Grade</div>
          <div style="font-size:23px; font-weight:900; color:#a80e0e; margin-top:1px;">
            ${overallGrade}
          </div>
        </div>
        <div style="flex:0.9; padding:8px 6px; text-align:center; border-right:1.5px solid #d4b56a;">
          <div style="font-size:12px; font-weight:bold; color:#111;">Result</div>
          <div style="font-size:23px; font-weight:900; color:${isPass ? "#117a37" : "#a80e0e"}; margin-top:1px;">
            ${resultStatus}
          </div>
        </div>
        <div style="flex:1.25; padding:8px 6px; text-align:center;">
          <div style="font-size:12px; font-weight:bold; color:#111;">Certificate ID</div>
          <div style="font-size:16px; font-weight:900; color:#0b2c5e; margin-top:5px; letter-spacing:0.3px;">
            ${certificateId}
          </div>
        </div>
      </div>

      <!-- SPACER TO PUSH FOOTER DOWN CLEANLY -->
      <div style="flex:1; min-height:14px;"></div>

      <!-- FOOTER: QR CODE | STAMP | DIRECTOR SIGNATURE -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; padding:4px 10px 6px 10px; margin-top:8px;">

        <!-- LEFT: QR CODE -->
        <div style="width:140px; text-align:center;">
          <div style="width:82px; height:82px; margin:0 auto; border:1px solid #ccc; padding:3px; background:#fff;">
            ${
              data.qr
                ? `<img src="${data.qr}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:contain;" />`
                : `<div style="width:100%; height:100%; background:#f2f2f2; display:flex; align-items:center; justify-content:center; font-size:9px; color:#666;">QR CODE</div>`
            }
          </div>
          <div class="sans" style="
            margin-top:5px;
            background:#0b2c5e;
            color:#fff;
            font-size:10.5px;
            font-weight:bold;
            padding:4px 10px;
            border-radius:12px;
            display:inline-block;
          ">
            Verify Certificate
          </div>
        </div>

        <!-- CENTER: OFFICIAL STAMP -->
        <div style="flex:1; display:flex; justify-content:center; align-items:center;">
          ${
            data.instituteStamp
              ? `<img src="${data.instituteStamp}" crossorigin="anonymous" style="width:105px; height:105px; object-fit:contain;" />`
              : `<svg viewBox="0 0 120 120" style="width:102px; height:102px;">
                  <defs>
                    <path id="topArcMid" d="M20,60 A40,40 0 1,1 100,60" />
                    <path id="botArcMid" d="M100,64 A40,40 0 1,1 20,64" />
                  </defs>
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#18389c" stroke-width="2.5"/>
                  <circle cx="60" cy="60" r="47" fill="none" stroke="#18389c" stroke-width="1"/>
                  <circle cx="60" cy="60" r="30" fill="none" stroke="#18389c" stroke-width="1.5"/>
                  <text fill="#18389c" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">
                    <textPath href="#topArcMid" startOffset="50%" text-anchor="middle">${data.shortName || "EDUSTART RN"}</textPath>
                  </text>
                  <text fill="#18389c" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">
                    <textPath href="#botArcMid" startOffset="50%" text-anchor="middle">${data.stampCity || "Janghai, Prayagraj"}</textPath>
                  </text>
                  <text x="60" y="66" text-anchor="middle" fill="#18389c" font-size="21" font-weight="900" font-family="Arial, sans-serif">RN</text>
                </svg>`
          }
        </div>

        <!-- RIGHT: DIRECTOR SIGNATURE -->
        <div class="sans" style="width:195px; text-align:center;">
          <div style="height:46px; display:flex; align-items:flex-end; justify-content:center;">
            ${
              data.principalSignature
                ? `<img src="${data.principalSignature}" crossorigin="anonymous" style="max-height:46px; max-width:155px; object-fit:contain; mix-blend-mode:multiply;" />`
                : ""
            }
          </div>
          <div style="border-top:1.5px solid #0b2c5e; margin-top:2px; padding-top:3px;">
           
            <div style="font-size:11px; font-weight:bold; color:#111;">Director</div>
            <div style="font-size:8.5px; color:#222; line-height:1.25;">${instituteName}</div>
          </div>
        </div>

      </div>
    </div>

    <!-- BOTTOM NAVY CONTACT BAR -->
    <div class="sans" style="
      background:#0b2c5e;
      color:#fff;
      padding:8px 14px;
      display:flex;
      align-items:center;
      justify-content:space-between;
      font-size:10.5px;
      border-top:3px solid #e0a82e;
      gap:10px;
    ">
      <div style="display:flex; align-items:center; gap:6px; flex:1.5;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;" fill="#f5d061">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/>
        </svg>
        <span style="line-height:1.25;">${data.instituteAdress || "Janghai Colony, Near Post Office, Janghai, Prayagraj, Uttar Pradesh – 212401"}</span>
      </div>

      <div style="width:1.5px; height:24px; background:#e0a82e;"></div>

      <div style="display:flex; align-items:center; gap:6px; flex:1; justify-content:center;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;" fill="none" stroke="#f5d061" stroke-width="1.8">
          <circle cx="12" cy="12" r="9"/>
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>
        </svg>
        <span style="font-weight:bold;">${data.instituteWebsite || "www.edustartrn.in"}</span>
      </div>

      <div style="width:1.5px; height:24px; background:#e0a82e;"></div>

      <div style="display:flex; align-items:center; gap:6px; flex:0.85; justify-content:flex-end;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;">
          <circle cx="12" cy="12" r="10" fill="#25d366"/>
          <path d="M16.5 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.8c-.1.1-.3.2-.5.1-.8-.4-1.5-.9-2.1-1.6-.2-.2-.1-.3 0-.5l.5-.6c.1-.1.1-.3.1-.4l-.6-1.5c-.1-.3-.3-.3-.5-.3h-.4c-.2 0-.4.1-.6.3-.6.6-.9 1.5-.6 2.5.4 1.3 1.4 2.5 2.7 3.3 1 .6 2 .9 2.7.9.6 0 1.2-.2 1.6-.6.3-.3.5-.8.4-1.1 0-.2-.2-.3-.5-.4z" fill="#fff"/>
        </svg>
        <span style="font-weight:bold; font-size:12px;">${data.institutePhone || "8176830520"}</span>
      </div>
    </div>

  </div>
</div>

</body>
</html>`;
};


// =====================================================================
//  DESIGN : Certificate + Academic Marksheet (Annual / Combined Term I + Term II)
//  Royal Navy Blue, Gold & Red Theme — Exact Photo Replica
// =====================================================================

export const generateAnnualMarksheet5 = (term1: any, term2: any) => {
  const t1Marks = term1?.marks ?? [];
  const t2Marks = term2?.marks ?? [];

  const getOverallGrade = (percentage: number) => {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B+";
    if (percentage >= 60) return "B";
    if (percentage >= 50) return "C";
    if (percentage >= 40) return "D";
    return "E";
  };

  // Build combined subject rows matching by subjectName
  const combinedRows = t1Marks.map((m1: any) => {
    const m2 =
      t2Marks.find(
        (x: any) =>
          x.subjectName?.trim().toLowerCase() ===
          m1.subjectName?.trim().toLowerCase()
      ) || {};

    const t1Max = Number(m1.maxMarks ?? 100);
    const t2Max = Number(m2.maxMarks ?? 100);
    const t1Obt = Number(m1.obtained_marks ?? 0);
    const t2Obt = Number(m2.obtained_marks ?? 0);

    return {
      subjectName: m1.subjectName || "-",
      t1Max,
      t1Obt,
      t2Max,
      t2Obt,
      grandMax: t1Max + t2Max,
      grandObt: t1Obt + t2Obt,
    };
  });

  const t1TotalMax =
    Number(term1?.allsubjecttotal) ||
    combinedRows.reduce((s: number, r: any) => s + r.t1Max, 0);
  const t2TotalMax =
    Number(term2?.allsubjecttotal) ||
    combinedRows.reduce((s: number, r: any) => s + r.t2Max, 0);

  const t1TotalObt =
    Number(term1?.totalMarks) ||
    combinedRows.reduce((s: number, r: any) => s + r.t1Obt, 0);
  const t2TotalObt =
    Number(term2?.totalMarks) ||
    combinedRows.reduce((s: number, r: any) => s + r.t2Obt, 0);

  const grandTotalMax = t1TotalMax + t2TotalMax;
  const grandTotalObt = t1TotalObt + t2TotalObt;

  const p1 =
    term1?.percentage !== undefined
      ? Number(term1.percentage)
      : t1TotalMax > 0
      ? (t1TotalObt / t1TotalMax) * 100
      : 0;
  const p2 =
    term2?.percentage !== undefined
      ? Number(term2.percentage)
      : t2TotalMax > 0
      ? (t2TotalObt / t2TotalMax) * 100
      : 0;

  const avgPercentage = ((p1 + p2) / 2);
  const overallGrade = getOverallGrade(avgPercentage);
  const resultStatus = (
    term2?.status === "Fail" || term1?.status === "Fail"
      ? "FAIL"
      : avgPercentage >= 33
      ? "PASS"
      : "FAIL"
  );
  const isPass = resultStatus === "PASS";

  const info = { ...term1, ...term2 };
  const instituteName =
    info.instituteName ||
    "EDUSTART RN COMPUTER AND VOCATIONAL TRAINING INSTITUTE PRIVATE LIMITED";
  const certificateId =
    info.certificateId || info.enrolment || info.rollNumber || "EDU-RN-2026-001";
  const courseDuration = info.duration || info.session || "1 Year";
  const relationLabel = info.relationLabel || "S/O";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Annual Certificate & Marksheet - ${info.studentName || "Student"}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 4mm;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #ffffff;
    color: #0b2c5e;
  }

  .cert-outer {
    width: 100%;
    min-height: 287mm;
    background: #fff;
    border: 4px solid #c9921e;
    padding: 4px;
    position: relative;
    display: flex;
    flex-direction: column;
  }

  .cert-inner {
    flex: 1;
    border: 2px solid #0b2c5e;
    position: relative;
    overflow: hidden;
    background: linear-gradient(180deg, #ffffff 0%, #fffdf6 55%, #ffffff 100%);
    display: flex;
    flex-direction: column;
  }

  .serif {
    font-family: 'Georgia', 'Times New Roman', serif;
  }

  .sans {
    font-family: Arial, Helvetica, sans-serif;
  }
</style>
</head>
<body>

<div class="cert-outer">
  <div class="cert-inner">

    <!-- TOP LEFT CORNER SWOOSH -->
    <svg viewBox="0 0 220 140" style="position:absolute; top:0; left:0; width:195px; height:125px; z-index:0; pointer-events:none;">
      <path d="M0,0 L215,0 C145,18 68,58 0,130 Z" fill="#0b2c5e" />
      <path d="M0,122 C66,54 142,16 210,0 L220,0 C148,22 72,64 0,138 Z" fill="#e0a82e" />
      <path d="M0,0 L165,0 C110,16 52,48 0,102 Z" fill="#133d7c" />
    </svg>

    <!-- TOP RIGHT CORNER SWOOSH -->
    <svg viewBox="0 0 220 140" style="position:absolute; top:0; right:0; width:195px; height:125px; z-index:0; pointer-events:none;">
      <path d="M220,0 L5,0 C75,18 152,58 220,130 Z" fill="#0b2c5e" />
      <path d="M220,122 C154,54 78,16 10,0 L0,0 C72,22 148,64 220,138 Z" fill="#e0a82e" />
      <path d="M220,0 L55,0 C110,16 168,48 220,102 Z" fill="#133d7c" />
    </svg>

    <!-- MAIN CONTENT -->
    <div style="position:relative; z-index:1; padding: 14px 20px 10px 20px; flex:1; display:flex; flex-direction:column;">

      <!-- TOP HEADER: ISO BADGE | CENTER LOGO | GOVT BADGE -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-top:4px;">

        <!-- LEFT: ISO CERTIFIED BADGE (STATIC) -->
        <div style="width:115px; display:flex; flex-direction:column; align-items:center; flex-shrink:0;">
          <svg viewBox="0 0 110 125" style="width:94px; height:106px;">
            <polygon points="32,80 18,122 36,112 45,123 52,85" fill="#9c1414" />
            <polygon points="78,80 92,122 74,112 65,123 58,85" fill="#b31b1b" />
            <circle cx="55" cy="48" r="44" fill="#d49b24" />
            <circle cx="55" cy="48" r="40" fill="#f3cb5f" stroke="#9e6d10" stroke-width="1.5" />
            <circle cx="55" cy="48" r="34" fill="#4e1810" />
            <text x="55" y="40" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold" font-family="Georgia, serif">ISO</text>
            <text x="55" y="53" text-anchor="middle" fill="#ffe699" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">Certified</text>
            <text x="55" y="65" text-anchor="middle" fill="#fff" font-size="9.5" font-family="Arial, sans-serif">Institute</text>
            <text x="55" y="75" text-anchor="middle" fill="#f3cb5f" font-size="8">★ ★ ★</text>
          </svg>
        </div>

        <!-- CENTER: INSTITUTE LOGO -->
        <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding-top:2px;">
          <div style="display:flex; align-items:center; justify-content:center; gap:6px;">
            <svg viewBox="0 0 36 80" style="width:28px; height:64px;">
              <path d="M30,74 C10,58 8,24 28,6" fill="none" stroke="#c9921e" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="14" cy="20" rx="6" ry="3" transform="rotate(-35 14 20)" fill="#d4a024"/>
              <ellipse cx="10" cy="34" rx="6" ry="3" transform="rotate(-15 10 34)" fill="#c9921e"/>
              <ellipse cx="11" cy="49" rx="6" ry="3" transform="rotate(10 11 49)" fill="#d4a024"/>
              <ellipse cx="18" cy="63" rx="6" ry="3" transform="rotate(32 18 63)" fill="#c9921e"/>
            </svg>

            ${
              info.instituteLogo
                ? `<div style="width:74px; height:74px; border-radius:50%; border:3px solid #c9921e; background:#fff; overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.18);">
                    <img src="${info.instituteLogo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:contain;" />
                  </div>`
                : `<div style="width:74px; height:74px; border-radius:50%; background:#a80e0e; border:3px solid #f5d061; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 6px rgba(0,0,0,0.2);">
                    <span class="sans" style="color:#fff; font-size:28px; font-weight:900; letter-spacing:1px;">RN</span>
                  </div>`
            }

            <svg viewBox="0 0 36 80" style="width:28px; height:64px; transform:scaleX(-1);">
              <path d="M30,74 C10,58 8,24 28,6" fill="none" stroke="#c9921e" stroke-width="3" stroke-linecap="round"/>
              <ellipse cx="14" cy="20" rx="6" ry="3" transform="rotate(-35 14 20)" fill="#d4a024"/>
              <ellipse cx="10" cy="34" rx="6" ry="3" transform="rotate(-15 10 34)" fill="#c9921e"/>
              <ellipse cx="11" cy="49" rx="6" ry="3" transform="rotate(10 11 49)" fill="#d4a024"/>
              <ellipse cx="18" cy="63" rx="6" ry="3" transform="rotate(32 18 63)" fill="#c9921e"/>
            </svg>
          </div>
        </div>

        <!-- RIGHT: GOVT RECOGNIZED BADGE (STATIC) -->
        <div style="width:115px; display:flex; flex-direction:column; align-items:center; flex-shrink:0;">
          <svg viewBox="0 0 110 125" style="width:94px; height:106px;">
            <polygon points="32,80 18,122 36,112 45,123 52,85" fill="#9c1414" />
            <polygon points="78,80 92,122 74,112 65,123 58,85" fill="#b31b1b" />
            <circle cx="55" cy="48" r="44" fill="#c9921e" />
            <circle cx="55" cy="48" r="39" fill="#f7da79" stroke="#a67210" stroke-width="1.5" />
            <text x="55" y="34" text-anchor="middle" fill="#2c1e05" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">Get Govt.</text>
            <text x="55" y="47" text-anchor="middle" fill="#2c1e05" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">Recognized</text>
            <text x="55" y="59" text-anchor="middle" fill="#2c1e05" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">Certificate</text>
            <text x="55" y="72" text-anchor="middle" fill="#8f5d00" font-size="9">★ ★ ★</text>
          </svg>
        </div>

      </div>

      <!-- INSTITUTE TITLE BLOCK -->
      <div style="text-align:center; margin-top:-6px;">
        <div class="sans" style="font-size:28px; font-weight:900; color:#a80e0e; letter-spacing:2px; line-height:1.05; text-transform:uppercase;">
          ${info.shortName || "EDUSTART"}
        </div>
        <div class="sans" style="font-size:19px; font-weight:900; color:#0b2c5e; line-height:1.15; letter-spacing:0.3px; text-transform:uppercase; margin-top:2px;">
          ${instituteName}
        </div>
        <div style="display:flex; align-items:center; justify-content:center; gap:10px; margin-top:4px;">
          <div style="height:1.5px; width:75px; background:#c9921e;"></div>
          <div class="serif" style="font-size:13px; font-style:italic; font-weight:bold; color:#0b2c5e;">
            ${info.tagline || "Skill Today... Success Tomorrow..."}
          </div>
          <div style="height:1.5px; width:75px; background:#c9921e;"></div>
        </div>
      </div>

      <!-- GOLD RIBBON: CERTIFICATE OF ACHIEVEMENT -->
      <div style="position:relative; display:flex; align-items:center; justify-content:center; margin:11px auto 9px auto; width:94%;">
        <div style="width:26px; height:28px; background:linear-gradient(135deg,#c9921e,#9e6b0b); clip-path:polygon(0 0, 100% 0, 100% 100%, 0 100%, 42% 50%); margin-right:-10px; margin-top:12px;"></div>
        <div class="serif" style="
          flex:1;
          max-width:520px;
          text-align:center;
          background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 50%, #c98f12 100%);
          border-top:2px solid #9e6b0b;
          border-bottom:2px solid #9e6b0b;
          padding:7px 18px;
          font-size:20px;
          font-weight:bold;
          color:#0b2c5e;
          letter-spacing:1.2px;
          box-shadow:0 3px 6px rgba(0,0,0,0.18);
          position:relative;
          z-index:2;
        ">
          CERTIFICATE OF ACHIEVEMENT
        </div>
        <div style="width:26px; height:28px; background:linear-gradient(135deg,#9e6b0b,#c9921e); clip-path:polygon(0 0, 100% 0, 58% 50%, 100% 100%, 0 100%); margin-left:-10px; margin-top:12px;"></div>
      </div>

      <!-- STUDENT CERTIFICATION SECTION (3 COLUMNS) -->
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin:5px 0 11px 0;">

        <!-- LEFT: GRADUATION CAP EMBLEM (STATIC) -->
        <div style="width:140px; flex-shrink:0; text-align:center;">
          <svg viewBox="0 0 150 135" style="width:136px; height:122px;">
            <path d="M40,95 C14,76 16,32 45,15" fill="none" stroke="#c9921e" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M110,95 C136,76 134,32 105,15" fill="none" stroke="#c9921e" stroke-width="3.5" stroke-linecap="round"/>
            <ellipse cx="26" cy="30" rx="7" ry="3.5" transform="rotate(-35 26 30)" fill="#e0a82e"/>
            <ellipse cx="20" cy="48" rx="7" ry="3.5" transform="rotate(-12 20 48)" fill="#c9921e"/>
            <ellipse cx="22" cy="66" rx="7" ry="3.5" transform="rotate(14 22 66)" fill="#e0a82e"/>
            <ellipse cx="30" cy="83" rx="7" ry="3.5" transform="rotate(34 30 83)" fill="#c9921e"/>
            <ellipse cx="124" cy="30" rx="7" ry="3.5" transform="rotate(35 124 30)" fill="#e0a82e"/>
            <ellipse cx="130" cy="48" rx="7" ry="3.5" transform="rotate(12 130 48)" fill="#c9921e"/>
            <ellipse cx="128" cy="66" rx="7" ry="3.5" transform="rotate(-14 128 66)" fill="#e0a82e"/>
            <ellipse cx="120" cy="83" rx="7" ry="3.5" transform="rotate(-34 120 83)" fill="#c9921e"/>
            <polygon points="75,26 112,41 75,56 38,41" fill="#0b2c5e" stroke="#e0a82e" stroke-width="1"/>
            <path d="M53,48 L53,64 C53,70 97,70 97,64 L97,48 L75,57 Z" fill="#133d7c"/>
            <line x1="106" y1="43" x2="106" y2="63" stroke="#e0a82e" stroke-width="2.5"/>
            <circle cx="106" cy="64" r="3" fill="#e0a82e"/>
            <g transform="rotate(-12 75 82)">
              <rect x="46" y="75" width="58" height="14" rx="5" fill="#f7da79" stroke="#a67210" stroke-width="1.2"/>
              <rect x="70" y="74" width="9" height="16" fill="#9c1414"/>
              <circle cx="48" cy="82" r="5" fill="#d4a024" stroke="#8a5e08" stroke-width="1"/>
            </g>
            <path d="M12,102 Q75,86 138,102 L134,122 Q75,106 16,122 Z" fill="#f0c14b" stroke="#9e6b0b" stroke-width="1.5"/>
            <text x="75" y="109" text-anchor="middle" fill="#0b2c5e" font-size="11" font-weight="bold" font-family="Arial, sans-serif">Learn • Practice • Grow</text>
          </svg>
        </div>

        <!-- CENTER: STUDENT DETAILS -->
        <div style="flex:1; text-align:center; padding:0 6px;">
          <div class="serif" style="font-size:15px; font-style:italic; font-weight:bold; color:#0b2c5e;">
            This is to certify that
          </div>

          <div class="serif" style="
            font-size:27px;
            font-weight:bold;
            color:#a80e0e;
            margin:3px auto 2px auto;
            display:inline-block;
            border-bottom:1.5px solid #c9921e;
            padding:0 16px 2px 16px;
            line-height:1.15;
          ">
            ${info.studentName || "Student Name"}
          </div>

          <div class="sans" style="font-size:14px; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            ${relationLabel} : <span style="font-weight:600; color:#111;">${info.fName || "-"}</span>
          </div>

          <div class="serif" style="font-size:13.5px; font-style:italic; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            has successfully completed the course
          </div>

          <!-- GOLD COURSE PILL -->
          <div class="sans" style="
            margin:6px auto;
            display:inline-block;
            min-width:210px;
            padding:5px 26px;
            border-radius:25px;
            background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 55%, #cf9515 100%);
            border:1.5px solid #b57e0f;
            font-size:20px;
            font-weight:900;
            color:#0b2c5e;
            letter-spacing:1px;
            text-transform:uppercase;
            box-shadow:0 2px 4px rgba(0,0,0,0.12);
          ">
            ${info.batchName || info.courseName || "COURSE"}
          </div>

          <div class="serif" style="font-size:12.5px; font-style:italic; font-weight:bold; color:#0b2c5e; line-height:1.3;">
            from ${instituteName}.
          </div>

          <div class="sans" style="font-size:13px; font-weight:bold; color:#0b2c5e; margin-top:4px;">
            Duration : ${courseDuration} &nbsp;|&nbsp; Session : ${info.session || "-"}
          </div>
        </div>

        <!-- RIGHT: STUDENT PHOTO -->
        <div style="width:128px; flex-shrink:0; display:flex; flex-direction:column; align-items:center;">
          <div style="
            width:118px;
            height:142px;
            border:3px solid #0b2c5e;
            border-radius:8px;
            overflow:hidden;
            background:#eef5fc;
            box-shadow:0 2px 6px rgba(0,0,0,0.18);
          ">
            ${
              info.photo
                ? `<img src="${info.photo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:cover;" />`
                : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:11px; color:#555;">PHOTO</div>`
            }
          </div>
        </div>

      </div>

      <!-- ANNUAL ACADEMIC MARKSHEET PILL HEADER -->
      <div style="text-align:center; margin-bottom:-13px; position:relative; z-index:3;">
        <div class="serif" style="
          display:inline-block;
          background:#0b2c5e;
          color:#f7da79;
          border:2.5px solid #e0a82e;
          border-radius:22px;
          padding:5px 34px;
          font-size:17px;
          font-weight:bold;
          letter-spacing:1.3px;
          box-shadow:0 2px 5px rgba(0,0,0,0.2);
        ">
          ANNUAL ACADEMIC MARKSHEET
        </div>
      </div>

      <!-- COMBINED ANNUAL MARKS TABLE (TERM I + TERM II + GRAND TOTAL) -->
      <div style="border:2.5px solid #c9921e; border-radius:10px; overflow:hidden; background:#fff;">
        <table class="sans" style="width:100%; border-collapse:collapse; font-size:12.5px;">
          <thead>
            <tr style="background:#0b2c5e; color:#ffffff;">
              <th rowspan="2" style="padding:18px 10px 6px 12px; text-align:left; border-right:1px solid #d4b56a; width:34%;">Subject</th>
              <th colspan="2" style="padding:16px 6px 4px 6px; text-align:center; border-right:1px solid #d4b56a; border-bottom:1px solid #d4b56a; color:#f7da79;">Term — I</th>
              <th colspan="2" style="padding:16px 6px 4px 6px; text-align:center; border-right:1px solid #d4b56a; border-bottom:1px solid #d4b56a; color:#f7da79;">Term — II</th>
              <th colspan="2" style="padding:16px 6px 4px 6px; text-align:center; border-bottom:1px solid #d4b56a; color:#f7da79;">Grand Total</th>
            </tr>
            <tr style="background:#133d7c; color:#ffffff; font-size:11px;">
              <th style="padding:4px; text-align:center; border-right:1px solid #d4b56a; width:10%;">Max</th>
              <th style="padding:4px; text-align:center; border-right:1px solid #d4b56a; width:11%;">Obt.</th>
              <th style="padding:4px; text-align:center; border-right:1px solid #d4b56a; width:10%;">Max</th>
              <th style="padding:4px; text-align:center; border-right:1px solid #d4b56a; width:11%;">Obt.</th>
              <th style="padding:4px; text-align:center; border-right:1px solid #d4b56a; width:11%;">Max</th>
              <th style="padding:4px; text-align:center; width:13%;">Obt.</th>
            </tr>
          </thead>
          <tbody>
            ${combinedRows
              .map(
                (r: any, i: number) => `
              <tr style="background:${i % 2 === 0 ? "#ffffff" : "#fbf5e4"};">
                <td style="padding:6px 12px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; font-weight:bold; color:#111;">
                  ${r.subjectName}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; color:#333;">
                  ${r.t1Max}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; font-weight:bold; color:#0b2c5e;">
                  ${r.t1Obt}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; color:#333;">
                  ${r.t2Max}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; font-weight:bold; color:#0b2c5e;">
                  ${r.t2Obt}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; border-right:1px solid #d4b56a; text-align:center; font-weight:bold; color:#111;">
                  ${r.grandMax}
                </td>
                <td style="padding:6px 4px; border-top:1px solid #d4b56a; text-align:center; font-weight:900; color:#a80e0e;">
                  ${r.grandObt}
                </td>
              </tr>`
              )
              .join("")}

            <!-- TOTAL ROW -->
            <tr style="background:linear-gradient(180deg, #fae08c 0%, #e4ac2c 100%); font-size:13px;">
              <td style="padding:7px 12px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; font-weight:900; text-align:center; color:#111;">
                Grand Total
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:bold; color:#111;">
                ${t1TotalMax}
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:900; color:#0b2c5e;">
                ${t1TotalObt}
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:bold; color:#111;">
                ${t2TotalMax}
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:900; color:#0b2c5e;">
                ${t2TotalObt}
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; border-right:1px solid #c9921e; text-align:center; font-weight:900; color:#111;">
                ${grandTotalMax}
              </td>
              <td style="padding:7px 4px; border-top:2px solid #c9921e; text-align:center; font-weight:900; color:#a80e0e;">
                ${grandTotalObt}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 4-COLUMN RESULT SUMMARY BOX -->
      <div class="sans" style="
        margin-top:11px;
        border:1.5px solid #d4b56a;
        border-radius:8px;
        background:#fffdf6;
        display:flex;
        overflow:hidden;
      ">
        <div style="flex:1.1; padding:7px 6px; text-align:center; border-right:1.5px solid #d4b56a;">
          <div style="font-size:11.5px; font-weight:bold; color:#111;">Overall Percentage</div>
          <div style="font-size:20px; font-weight:900; color:#a80e0e; margin-top:2px;">
            ${avgPercentage.toFixed(2)}%
          </div>
          <div style="font-size:9px; color:#555; margin-top:1px;">
            T1: ${p1.toFixed(1)}% &nbsp;|&nbsp; T2: ${p2.toFixed(1)}%
          </div>
        </div>
        <div style="flex:0.8; padding:7px 6px; text-align:center; border-right:1.5px solid #d4b56a; display:flex; flex-direction:column; justify-content:center;">
          <div style="font-size:11.5px; font-weight:bold; color:#111;">Grade</div>
          <div style="font-size:23px; font-weight:900; color:#a80e0e; margin-top:1px;">
            ${overallGrade}
          </div>
        </div>
        <div style="flex:0.85; padding:7px 6px; text-align:center; border-right:1.5px solid #d4b56a; display:flex; flex-direction:column; justify-content:center;">
          <div style="font-size:11.5px; font-weight:bold; color:#111;">Result</div>
          <div style="font-size:23px; font-weight:900; color:${isPass ? "#117a37" : "#a80e0e"}; margin-top:1px;">
            ${resultStatus}
          </div>
        </div>
        <div style="flex:1.25; padding:7px 6px; text-align:center; display:flex; flex-direction:column; justify-content:center;">
          <div style="font-size:11.5px; font-weight:bold; color:#111;">Certificate ID</div>
          <div style="font-size:15.5px; font-weight:900; color:#0b2c5e; margin-top:4px; letter-spacing:0.3px;">
            ${certificateId}
          </div>
        </div>
      </div>

      <!-- SPACER -->
      <div style="flex:1; min-height:12px;"></div>

      <!-- FOOTER: QR CODE | STAMP | DIRECTOR SIGNATURE -->
      <div style="display:flex; justify-content:space-between; align-items:flex-end; padding:4px 10px 6px 10px; margin-top:6px;">

        <!-- LEFT: QR CODE -->
        <div style="width:140px; text-align:center;">
          <div style="width:82px; height:82px; margin:0 auto; border:1px solid #ccc; padding:3px; background:#fff;">
            ${
              info.qr
                ? `<img src="${info.qr}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:contain;" />`
                : `<div style="width:100%; height:100%; background:#f2f2f2; display:flex; align-items:center; justify-content:center; font-size:9px; color:#666;">QR CODE</div>`
            }
          </div>
          <div class="sans" style="
            margin-top:5px;
            background:#0b2c5e;
            color:#fff;
            font-size:10.5px;
            font-weight:bold;
            padding:4px 10px;
            border-radius:12px;
            display:inline-block;
          ">
            Verify Certificate
          </div>
        </div>

        <!-- CENTER: OFFICIAL STAMP -->
        <div style="flex:1; display:flex; justify-content:center; align-items:center;">
          ${
            info.instituteStamp
              ? `<img src="${info.instituteStamp}" crossorigin="anonymous" style="width:105px; height:105px; object-fit:contain;" />`
              : `<svg viewBox="0 0 120 120" style="width:102px; height:102px;">
                  <defs>
                    <path id="topArcAnn" d="M20,60 A40,40 0 1,1 100,60" />
                    <path id="botArcAnn" d="M100,64 A40,40 0 1,1 20,64" />
                  </defs>
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#18389c" stroke-width="2.5"/>
                  <circle cx="60" cy="60" r="47" fill="none" stroke="#18389c" stroke-width="1"/>
                  <circle cx="60" cy="60" r="30" fill="none" stroke="#18389c" stroke-width="1.5"/>
                  <text fill="#18389c" font-size="10.5" font-weight="bold" font-family="Arial, sans-serif">
                    <textPath href="#topArcAnn" startOffset="50%" text-anchor="middle">${info.shortName || "EDUSTART RN"}</textPath>
                  </text>
                  <text fill="#18389c" font-size="9.5" font-weight="bold" font-family="Arial, sans-serif">
                    <textPath href="#botArcAnn" startOffset="50%" text-anchor="middle">${info.stampCity || "Janghai, Prayagraj"}</textPath>
                  </text>
                  <text x="60" y="66" text-anchor="middle" fill="#18389c" font-size="21" font-weight="900" font-family="Arial, sans-serif">RN</text>
                </svg>`
          }
        </div>

        <!-- RIGHT: DIRECTOR SIGNATURE -->
        <div class="sans" style="width:195px; text-align:center;">
          <div style="height:46px; display:flex; align-items:flex-end; justify-content:center;">
            ${
              info.principalSignature
                ? `<img src="${info.principalSignature}" crossorigin="anonymous" style="max-height:46px; max-width:155px; object-fit:contain; mix-blend-mode:multiply;" />`
                : ""
            }
          </div>
          <div style="border-top:1.5px solid #0b2c5e; margin-top:2px; padding-top:3px;">
            <div style="font-size:13px; font-weight:900; color:#0b2c5e;">${info.directorName || "Rajkumar Yadav"}</div>
            <div style="font-size:11px; font-weight:bold; color:#111;">Director</div>
            <div style="font-size:8.5px; color:#222; line-height:1.25;">${instituteName}</div>
          </div>
        </div>

      </div>
    </div>

    <!-- BOTTOM NAVY CONTACT BAR -->
    <div class="sans" style="
      background:#0b2c5e;
      color:#fff;
      padding:8px 14px;
      display:flex;
      align-items:center;
      justify-content:space-between;
      font-size:10.5px;
      border-top:3px solid #e0a82e;
      gap:10px;
    ">
      <div style="display:flex; align-items:center; gap:6px; flex:1.5;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;" fill="#f5d061">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/>
        </svg>
        <span style="line-height:1.25;">${info.instituteAdress || "Janghai Colony, Near Post Office, Janghai, Prayagraj, Uttar Pradesh – 212401"}</span>
      </div>

      <div style="width:1.5px; height:24px; background:#e0a82e;"></div>

      <div style="display:flex; align-items:center; gap:6px; flex:1; justify-content:center;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;" fill="none" stroke="#f5d061" stroke-width="1.8">
          <circle cx="12" cy="12" r="9"/>
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>
        </svg>
        <span style="font-weight:bold;">${info.instituteWebsite || "www.edustartrn.in"}</span>
      </div>

      <div style="width:1.5px; height:24px; background:#e0a82e;"></div>

      <div style="display:flex; align-items:center; gap:6px; flex:0.85; justify-content:flex-end;">
        <svg viewBox="0 0 24 24" style="width:18px; height:18px; flex-shrink:0;">
          <circle cx="12" cy="12" r="10" fill="#25d366"/>
          <path d="M16.5 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.8c-.1.1-.3.2-.5.1-.8-.4-1.5-.9-2.1-1.6-.2-.2-.1-.3 0-.5l.5-.6c.1-.1.1-.3.1-.4l-.6-1.5c-.1-.3-.3-.3-.5-.3h-.4c-.2 0-.4.1-.6.3-.6.6-.9 1.5-.6 2.5.4 1.3 1.4 2.5 2.7 3.3 1 .6 2 .9 2.7.9.6 0 1.2-.2 1.6-.6.3-.3.5-.8.4-1.1 0-.2-.2-.3-.5-.4z" fill="#fff"/>
        </svg>
        <span style="font-weight:bold; font-size:12px;">${info.institutePhone || "8176830520"}</span>
      </div>
    </div>

  </div>
</div>

</body>
</html>`;
};