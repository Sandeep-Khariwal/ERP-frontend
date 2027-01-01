// Helper: Convert integer marks to words (e.g., 1001 -> "One Thousand and One")
const numberToWords = (num: number): string => {
  const n = Math.floor(Math.abs(Number(num) || 0));
  if (n === 0) return "Zero";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  const convertBelow1000 = (val: number): string => {
    let str = "";
    if (val >= 100) {
      str += ones[Math.floor(val / 100)] + " Hundred";
      val %= 100;
      if (val > 0) str += " and ";
    }
    if (val >= 20) {
      str += tens[Math.floor(val / 10)];
      if (val % 10 > 0) str += " " + ones[val % 10];
    } else if (val > 0) {
      str += ones[val];
    }
    return str;
  };

  if (n < 1000) return convertBelow1000(n);
  if (n < 100000) {
    const th = Math.floor(n / 1000);
    const rem = n % 1000;
    return (
      convertBelow1000(th) +
      " Thousand" +
      (rem > 0 ? (rem < 100 ? " and " : " ") + convertBelow1000(rem) : "")
    );
  }
  return String(n);
};

const getGradeLabel = (percentage: number): string => {
  if (percentage >= 80) return "Excellent";
  if (percentage >= 70) return "Good";
  if (percentage >= 60) return "Fair";
  if (percentage >= 50) return "Satisfactory";
  if (percentage >= 33) return "Pass";
  return "Needs Improvement";
};

// =====================================================================
//  DESIGN : Hi-Tech Digital Education Style — Mid-Term Marksheet
//  Certificate + Marksheet (Single Term)
// =====================================================================

export const  generateMidTermMarksheet6 = (data: any) => {
  const marksList = data.marks ?? [];
  const totalMax =
    Number(data.allsubjecttotal) ||
    marksList.reduce((acc: number, m: any) => acc + Number(m.maxMarks ?? 100), 0);
  const totalObtained =
    Number(data.totalMarks) ||
    marksList.reduce(
      (acc: number, m: any) => acc + Number(m.obtained_marks ?? 0),
      0
    );

  const percentageNum =
    data.percentage !== undefined && data.percentage !== null
      ? Number(data.percentage)
      : totalMax > 0
      ? (totalObtained / totalMax) * 100
      : 0;

  const gradeLabel = data.overallGrade || getGradeLabel(percentageNum);
  const statusText = data.status || (percentageNum >= 33 ? "Pass" : "Fail");
  const isPass = statusText.toLowerCase() === "pass";
  const certificateNo =
    data.certificateId || data.enrolment || data.rollNumber || "-";
  const durationText = data.duration || data.session || "12 months";
  const relationLabel = data.relationLabel || "S/o";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Certificate + Marksheet - ${data.studentName || "Student"}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 5mm;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: Arial, Helvetica, sans-serif;
    background: #fff;
    color: #111;
  }

  .ornament-frame {
    width: 100%;
    min-height: 285mm;
    padding: 10px;
    background:
      repeating-linear-gradient(
        45deg,
        #1b3c73 0px,
        #1b3c73 4px,
        #dce6f5 4px,
        #dce6f5 8px,
        #2b5599 8px,
        #2b5599 11px,
        #f2f6fc 11px,
        #f2f6fc 14px
      );
    border: 2px solid #162f5c;
    display: flex;
    flex-direction: column;
  }

  .inner-sheet {
    flex: 1;
    background: #fff;
    border: 2px solid #162f5c;
    padding: 10px 14px 10px 14px;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .serif-italic {
    font-family: 'Georgia', 'Times New Roman', serif;
    font-style: italic;
  }

  .marks-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.8px solid #162f5c;
  }

  .marks-table th,
  .marks-table td {
    border-left: 1.4px solid #162f5c;
    border-right: 1.4px solid #162f5c;
  }

  .marks-table thead th {
    border-bottom: 1.8px solid #162f5c;
    padding: 5px 6px;
    font-size: 12px;
    font-weight: bold;
    color: #111;
    background: #f4f7fc;
  }
</style>
</head>
<body>

<div class="ornament-frame">
  <div class="inner-sheet">

    <!-- TOP AFFILIATION / EMAIL BAR -->
    <div style="display:flex; justify-content:space-between; align-items:flex-start; font-size:9.5px; color:#111; font-weight:600; border-bottom:1px solid #d5dfec; padding-bottom:4px; margin-bottom:6px;">
      <div>
        <div>${data.affiliationText || "Affiliated with NLCE Training Center Pvt. Ltd. &nbsp;&nbsp; CIN No. U74999BR2018PTC040263"}</div>
        <div style="font-size:9px; color:#333; margin-top:1px;">${data.registrationText || "Registered under the Companies Act 2013, Ministry of Corporate Affairs, Govt. of India"}</div>
      </div>
      <div style="text-align:right;">
        E.Mail : ${data.instituteEmail || "hitechdigitaleducation@gmail.com"}
      </div>
    </div>

    <!-- HEADER: LOGO + BRAND NAME -->
    <div style="display:flex; align-items:center; gap:12px; margin-bottom:4px;">
      <div style="width:96px; height:96px; flex-shrink:0; display:flex; align-items:center; justify-content:center;">
        ${
          data.instituteLogo
            ? `<img src="${data.instituteLogo}" crossorigin="anonymous" style="width:94px; height:94px; object-fit:contain; border-radius:50%;" />`
            : `<svg viewBox="0 0 100 100" style="width:94px; height:94px;">
                <circle cx="50" cy="50" r="46" fill="#fff" stroke="#162f5c" stroke-width="3"/>
                <circle cx="50" cy="50" r="38" fill="none" stroke="#c0392b" stroke-width="2"/>
                <text x="50" y="54" text-anchor="middle" fill="#162f5c" font-size="18" font-weight="900">HT</text>
              </svg>`
        }
      </div>

      <div style="flex:1; text-align:center;">
        <div style="font-size:32px; font-weight:900; letter-spacing:1px; line-height:1.05; text-transform:uppercase; color:#1153a6;">
          ${data.instituteName || 'Hi-Tech <span style="color:#d62828;">DIGITAL</span> <span style="color:#1b7a2c; font-size:24px;">EDUCATION</span>'}
        </div>
        <div class="serif-italic" style="font-size:20px; font-weight:bold; color:#c83226; margin-top:4px; letter-spacing:0.5px;">
          ${data.examName ? `${data.examName} — Certificate + Marksheet` : "Certificate + Marksheet"}
        </div>
        <div style="font-size:16px; font-weight:900; color:#b22222; margin-top:5px;">
          ${data.batchName || data.courseName || "ADCA (Advance Diploma in Computer Application)"}
        </div>
      </div>
    </div>

    <!-- PHOTO + CERTIFICATION STATEMENT -->
    <div style="display:flex; align-items:flex-start; gap:14px; margin:10px 0 8px 0;">
      <div style="
        width:106px;
        height:126px;
        border:2px solid #162f5c;
        overflow:hidden;
        background:#f0f4fa;
        flex-shrink:0;
      ">
        ${
          data.photo
            ? `<img src="${data.photo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:cover;" />`
            : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:11px; color:#555;">PHOTO</div>`
        }
      </div>

      <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:126px;">
        <div class="serif-italic" style="font-size:14.5px; line-height:1.75; color:#111; text-align:justify;">
          This is to certify that
          <strong style="color:#0b2c5e; font-size:15.5px; text-transform:uppercase;">${data.studentName || "STUDENT NAME"}</strong>
          ${relationLabel}
          <strong style="color:#0b2c5e; text-transform:uppercase;">${data.fName || "-"}</strong>
          has been awarded
          <strong style="color:#0b2c5e;">${data.batchName || data.courseName || "ADCA"}</strong>
          having completed the curriculum from our center with grade
          <strong style="color:#0b2c5e;">${gradeLabel}</strong>
          and
          <strong style="color:#0b2c5e;">${durationText}</strong>
          given under our supervision.
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12.5px; font-weight:bold; color:#111; margin-top:10px;">
          <div>Issue Date: <span style="font-weight:900;">${data.date || "-"}</span></div>
          <div>Certificate No.: <span style="font-weight:900;">${certificateNo}</span></div>
        </div>
      </div>
    </div>

    <!-- MARKS TABLE WITH RIGHT-SIDE RESULT COLUMN -->
    <div style="position:relative; margin-top:4px; flex:1; display:flex; flex-direction:column;">
      ${
        data.instituteLogo
          ? `<img src="${data.instituteLogo}" crossorigin="anonymous" style="
              position:absolute;
              top:52%;
              left:40%;
              transform:translate(-50%,-50%);
              width:250px;
              height:250px;
              object-fit:contain;
              opacity:0.08;
              pointer-events:none;
              z-index:0;
            " />`
          : ""
      }

      <table class="marks-table" style="position:relative; z-index:1;">
        <thead>
          <tr>
            <th style="width:46%; text-align:center;">Subject / Course / Modules</th>
            <th style="width:13%; text-align:center;">Max. Marks</th>
            <th style="width:14%; text-align:center;">Marks Secured</th>
            <th style="width:27%; text-align:center;">Result</th>
          </tr>
        </thead>
        <tbody>
          ${marksList
            .map(
              (m: any, i: number) => `
            <tr>
              <td style="padding:5px 10px; font-size:12px; font-weight:bold; color:#111;">
                ${m.subjectName || "-"}
              </td>
              <td style="padding:5px 6px; font-size:12px; font-weight:bold; text-align:center;">
                ${m.maxMarks ?? 100}
              </td>
              <td style="padding:5px 6px; font-size:12px; font-weight:bold; text-align:center;">
                ${m.obtained_marks ?? "-"}
              </td>
              ${
                i === 0
                  ? `<td rowspan="${Math.max(marksList.length, 1) + 1}" style="vertical-align:top; padding:10px 10px 8px 10px; font-size:12.5px; color:#111;">
                      <div style="font-weight:900; margin-bottom:2px;">Total : ${totalObtained} / ${totalMax}</div>
                      <div style="font-size:11px; font-weight:bold; color:#222; margin-bottom:16px;">(${numberToWords(totalObtained)})</div>

                      <div style="font-weight:900; margin-bottom:16px;">Percentage : ${percentageNum.toFixed(2)}%</div>

                      <div style="font-weight:900; margin-bottom:16px;">
                        Result : <span style="color:${isPass ? "#117a37" : "#c0392b"};">${statusText}</span>
                      </div>

                      <div style="font-weight:900; margin-bottom:18px;">Grade : ${gradeLabel}</div>

                      <div style="text-align:center; margin-top:26px;">
                        ${
                          data.qr
                            ? `<img src="${data.qr}" crossorigin="anonymous" style="width:95px; height:95px; object-fit:contain; border:1px solid #bbb; padding:3px; background:#fff;" />`
                            : `<div style="width:95px; height:95px; margin:0 auto; border:1px solid #bbb; display:flex; align-items:center; justify-content:center; font-size:10px; color:#666;">QR CODE</div>`
                        }
                      </div>
                    </td>`
                  : ""
              }
            </tr>`
            )
            .join("")}

          <!-- EXTRA FILLER ROW FOR CLEAN HEIGHT -->
          <tr>
            <td style="height:28px;">&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            ${marksList.length === 0 ? `<td>-</td>` : ""}
          </tr>
        </tbody>
      </table>
    </div>

    <!-- FOOTER: ISO BADGE | EXAM CONTROLLER | STAMP | DIRECTOR -->
    <div style="display:flex; align-items:flex-end; justify-content:space-between; margin-top:12px; gap:8px;">

      <!-- LEFT: ISO 9001:2015 BADGE -->
      <div style="width:125px; flex-shrink:0;">
        <svg viewBox="0 0 130 130" style="width:110px; height:110px;">
          <circle cx="65" cy="65" r="58" fill="#fff" stroke="#1860b5" stroke-width="5"/>
          <circle cx="65" cy="65" r="46" fill="#1860b5"/>
          <circle cx="65" cy="65" r="36" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="3,2"/>
          <text x="65" y="21" text-anchor="middle" fill="#1860b5" font-size="11" font-weight="bold" font-family="Arial, sans-serif">CERTIFIED</text>
          <text x="65" y="64" text-anchor="middle" fill="#fff" font-size="25" font-weight="900" font-family="Arial, sans-serif">ISO</text>
          <text x="65" y="81" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold" font-family="Arial, sans-serif">9001:2015</text>
          <text x="65" y="116" text-anchor="middle" fill="#1860b5" font-size="11" font-weight="bold" font-family="Arial, sans-serif">COMPANY</text>
        </svg>
      </div>

      <!-- RIGHT SIDE: SIGNATURES + VERIFY URL + GRADING SCALE -->
      <div style="flex:1;">
        <div style="display:flex; align-items:flex-end; justify-content:space-around; margin-bottom:8px;">

          <!-- EXAM CONTROLLER -->
          <div style="text-align:center; width:145px;">
            <div style="height:40px; display:flex; align-items:flex-end; justify-content:center;">
              ${
                data.examControllerSignature
                  ? `<img src="${data.examControllerSignature}" crossorigin="anonymous" style="max-height:38px; max-width:130px; object-fit:contain; mix-blend-mode:multiply;" />`
                  : ""
              }
            </div>
            <div style="font-size:11px; font-weight:bold; color:#111; border-top:1px solid #888; padding-top:2px;">
              ${data.examControllerName || "M. K. Singh"}
            </div>
            <div style="font-size:10px; font-weight:bold; color:#333;">(Exam Controller)</div>
          </div>

          <!-- DIRECTOR STAMP -->
          <div style="width:82px; text-align:center;">
            ${
              data.instituteStamp
                ? `<img src="${data.instituteStamp}" crossorigin="anonymous" style="width:78px; height:78px; object-fit:contain;" />`
                : `<svg viewBox="0 0 100 100" style="width:76px; height:76px;">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#18389c" stroke-width="2.5"/>
                    <circle cx="50" cy="50" r="37" fill="none" stroke="#18389c" stroke-width="1"/>
                    <text x="50" y="54" text-anchor="middle" fill="#a80e0e" font-size="13" font-weight="900" font-family="Arial, sans-serif">DIRECTOR</text>
                  </svg>`
            }
          </div>

          <!-- DIRECTOR SIGNATURE -->
          <div style="text-align:center; width:145px;">
            <div style="height:40px; display:flex; align-items:flex-end; justify-content:center;">
              ${
                data.principalSignature
                  ? `<img src="${data.principalSignature}" crossorigin="anonymous" style="max-height:38px; max-width:130px; object-fit:contain; mix-blend-mode:multiply;" />`
                  : ""
              }
            </div>
            <div style="font-size:11px; font-weight:bold; color:#111; border-top:1px solid #888; padding-top:2px;">
              ${data.directorName || "Director"}
            </div>
            <div style="font-size:10px; font-weight:bold; color:#333;">(Director)</div>
          </div>

        </div>

        <!-- VERIFY URL -->
        <div style="text-align:center; font-size:11px; font-weight:bold; color:#111; margin-bottom:4px;">
          To verify this certificate visit : <span style="color:#0b2c5e;">${data.instituteWebsite || "http://hitechdigitaleducation.nlceindia.com"}</span>
        </div>

        <!-- GRADING SCALE BAR -->
        <table style="width:100%; border-collapse:collapse; font-size:11px; text-align:center; border:1px solid #777;">
          <tr style="background:#9a9a9a; color:#fff; font-weight:bold;">
            <td style="padding:3px; border:1px solid #777; width:25%;">Excellent</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Good</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Fair</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Satisfactory</td>
          </tr>
          <tr style="background:#fff; color:#111; font-weight:bold;">
            <td style="padding:3px; border:1px solid #777;">80% - 100%</td>
            <td style="padding:3px; border:1px solid #777;">70% - 79.9%</td>
            <td style="padding:3px; border:1px solid #777;">60% - 69.9%</td>
            <td style="padding:3px; border:1px solid #777;">50% - 59.9%</td>
          </tr>
        </table>
      </div>

    </div>

  </div>
</div>

</body>
</html>`;
};


// =====================================================================
//  DESIGN : Hi-Tech Digital Education Style — Annual Marksheet
//  Certificate + Marksheet (Combined Term I + Term II)
// =====================================================================

export const generateAnnualMarksheet6 = (term1: any, term2: any) => {
  const info = { ...term1, ...term2 };
  const t1Marks = term1?.marks ?? [];
  const t2Marks = term2?.marks ?? [];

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

  const avgPercentage = (p1 + p2) / 2;
  const gradeLabel = getGradeLabel(avgPercentage);
  const statusText =
    term1?.status === "Fail" || term2?.status === "Fail"
      ? "Fail"
      : avgPercentage >= 33
      ? "Pass"
      : "Fail";
  const isPass = statusText === "Pass";

  const certificateNo =
    info.certificateId || info.enrolment || info.rollNumber || "-";
  const durationText = info.duration || info.session || "12 months";
  const relationLabel = info.relationLabel || "S/o";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Annual Certificate + Marksheet - ${info.studentName || "Student"}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 5mm;
  }

  * {
    box-sizing: border-box;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    margin: 0;
    padding: 0;
    font-family: Arial, Helvetica, sans-serif;
    background: #fff;
    color: #111;
  }

  .ornament-frame {
    width: 100%;
    min-height: 285mm;
    padding: 10px;
    background:
      repeating-linear-gradient(
        45deg,
        #1b3c73 0px,
        #1b3c73 4px,
        #dce6f5 4px,
        #dce6f5 8px,
        #2b5599 8px,
        #2b5599 11px,
        #f2f6fc 11px,
        #f2f6fc 14px
      );
    border: 2px solid #162f5c;
    display: flex;
    flex-direction: column;
  }

  .inner-sheet {
    flex: 1;
    background: #fff;
    border: 2px solid #162f5c;
    padding: 10px 14px 10px 14px;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .serif-italic {
    font-family: 'Georgia', 'Times New Roman', serif;
    font-style: italic;
  }

  .marks-table {
    width: 100%;
    border-collapse: collapse;
    border: 1.8px solid #162f5c;
  }

  .marks-table th,
  .marks-table td {
    border-left: 1.2px solid #162f5c;
    border-right: 1.2px solid #162f5c;
  }

  .marks-table thead th {
    border-bottom: 1.5px solid #162f5c;
    padding: 4px 4px;
    font-size: 11px;
    font-weight: bold;
    color: #111;
    background: #f4f7fc;
  }
</style>
</head>
<body>

<div class="ornament-frame">
  <div class="inner-sheet">

    <!-- TOP AFFILIATION / EMAIL BAR -->
    <div style="display:flex; justify-content:space-between; align-items:flex-start; font-size:9.5px; color:#111; font-weight:600; border-bottom:1px solid #d5dfec; padding-bottom:4px; margin-bottom:6px;">
      <div>
        <div>${info.affiliationText || "Affiliated with NLCE Training Center Pvt. Ltd. &nbsp;&nbsp; CIN No. U74999BR2018PTC040263"}</div>
        <div style="font-size:9px; color:#333; margin-top:1px;">${info.registrationText || "Registered under the Companies Act 2013, Ministry of Corporate Affairs, Govt. of India"}</div>
      </div>
      <div style="text-align:right;">
        E.Mail : ${info.instituteEmail || "hitechdigitaleducation@gmail.com"}
      </div>
    </div>

    <!-- HEADER: LOGO + BRAND NAME -->
    <div style="display:flex; align-items:center; gap:12px; margin-bottom:4px;">
      <div style="width:94px; height:94px; flex-shrink:0; display:flex; align-items:center; justify-content:center;">
        ${
          info.instituteLogo
            ? `<img src="${info.instituteLogo}" crossorigin="anonymous" style="width:92px; height:92px; object-fit:contain; border-radius:50%;" />`
            : `<svg viewBox="0 0 100 100" style="width:92px; height:92px;">
                <circle cx="50" cy="50" r="46" fill="#fff" stroke="#162f5c" stroke-width="3"/>
                <circle cx="50" cy="50" r="38" fill="none" stroke="#c0392b" stroke-width="2"/>
                <text x="50" y="54" text-anchor="middle" fill="#162f5c" font-size="18" font-weight="900">HT</text>
              </svg>`
        }
      </div>

      <div style="flex:1; text-align:center;">
        <div style="font-size:31px; font-weight:900; letter-spacing:1px; line-height:1.05; text-transform:uppercase; color:#1153a6;">
          ${info.instituteName || 'Hi-Tech <span style="color:#d62828;">DIGITAL</span> <span style="color:#1b7a2c; font-size:23px;">EDUCATION</span>'}
        </div>
        <div class="serif-italic" style="font-size:19px; font-weight:bold; color:#c83226; margin-top:3px; letter-spacing:0.5px;">
          Annual Certificate + Marksheet
        </div>
        <div style="font-size:15.5px; font-weight:900; color:#b22222; margin-top:4px;">
          ${info.batchName || info.courseName || "ADCA (Advance Diploma in Computer Application)"}
        </div>
      </div>
    </div>

    <!-- PHOTO + CERTIFICATION STATEMENT -->
    <div style="display:flex; align-items:flex-start; gap:14px; margin:9px 0 7px 0;">
      <div style="
        width:104px;
        height:122px;
        border:2px solid #162f5c;
        overflow:hidden;
        background:#f0f4fa;
        flex-shrink:0;
      ">
        ${
          info.photo
            ? `<img src="${info.photo}" crossorigin="anonymous" style="width:100%; height:100%; object-fit:cover;" />`
            : `<div style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; font-size:11px; color:#555;">PHOTO</div>`
        }
      </div>

      <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:122px;">
        <div class="serif-italic" style="font-size:14px; line-height:1.7; color:#111; text-align:justify;">
          This is to certify that
          <strong style="color:#0b2c5e; font-size:15px; text-transform:uppercase;">${info.studentName || "STUDENT NAME"}</strong>
          ${relationLabel}
          <strong style="color:#0b2c5e; text-transform:uppercase;">${info.fName || "-"}</strong>
          has been awarded
          <strong style="color:#0b2c5e;">${info.batchName || info.courseName || "ADCA"}</strong>
          having completed the curriculum from our center with grade
          <strong style="color:#0b2c5e;">${gradeLabel}</strong>
          and
          <strong style="color:#0b2c5e;">${durationText}</strong>
          given under our supervision.
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; font-weight:bold; color:#111; margin-top:8px;">
          <div>Issue Date: <span style="font-weight:900;">${info.date || "-"}</span></div>
          <div>Session: <span style="font-weight:900;">${info.session || "-"}</span></div>
          <div>Certificate No.: <span style="font-weight:900;">${certificateNo}</span></div>
        </div>
      </div>
    </div>

    <!-- ANNUAL MARKS TABLE WITH RIGHT-SIDE RESULT COLUMN -->
    <div style="position:relative; margin-top:4px; flex:1; display:flex; flex-direction:column;">
      ${
        info.instituteLogo
          ? `<img src="${info.instituteLogo}" crossorigin="anonymous" style="
              position:absolute;
              top:52%;
              left:38%;
              transform:translate(-50%,-50%);
              width:250px;
              height:250px;
              object-fit:contain;
              opacity:0.08;
              pointer-events:none;
              z-index:0;
            " />`
          : ""
      }

      <table class="marks-table" style="position:relative; z-index:1;">
        <thead>
          <tr>
            <th rowspan="2" style="width:32%; text-align:center;">Subject / Course / Modules</th>
            <th colspan="2" style="width:14%; text-align:center;">Term I</th>
            <th colspan="2" style="width:14%; text-align:center;">Term II</th>
            <th colspan="2" style="width:15%; text-align:center;">Total</th>
            <th rowspan="2" style="width:25%; text-align:center;">Annual Result</th>
          </tr>
          <tr style="font-size:10px;">
            <th style="width:7%;">Max</th>
            <th style="width:7%;">Obt</th>
            <th style="width:7%;">Max</th>
            <th style="width:7%;">Obt</th>
            <th style="width:7%;">Max</th>
            <th style="width:8%;">Obt</th>
          </tr>
        </thead>
        <tbody>
          ${combinedRows
            .map(
              (r: any, i: number) => `
            <tr>
              <td style="padding:5px 7px; font-size:11px; font-weight:bold; color:#111;">
                ${r.subjectName}
              </td>
              <td style="padding:5px 3px; font-size:11px; text-align:center;">${r.t1Max}</td>
              <td style="padding:5px 3px; font-size:11px; font-weight:bold; text-align:center;">${r.t1Obt}</td>
              <td style="padding:5px 3px; font-size:11px; text-align:center;">${r.t2Max}</td>
              <td style="padding:5px 3px; font-size:11px; font-weight:bold; text-align:center;">${r.t2Obt}</td>
              <td style="padding:5px 3px; font-size:11px; font-weight:bold; text-align:center;">${r.grandMax}</td>
              <td style="padding:5px 3px; font-size:11px; font-weight:900; text-align:center; color:#0b2c5e;">${r.grandObt}</td>
              ${
                i === 0
                  ? `<td rowspan="${Math.max(combinedRows.length, 1) + 1}" style="vertical-align:top; padding:8px 8px 6px 8px; font-size:11.5px; color:#111;">
                      <div style="font-size:10.5px; font-weight:bold; color:#333; margin-bottom:2px;">Term I : ${t1TotalObt}/${t1TotalMax} (${p1.toFixed(1)}%)</div>
                      <div style="font-size:10.5px; font-weight:bold; color:#333; margin-bottom:10px; border-bottom:1px solid #d5dfec; padding-bottom:6px;">Term II : ${t2TotalObt}/${t2TotalMax} (${p2.toFixed(1)}%)</div>

                      <div style="font-weight:900; margin-bottom:2px;">Total : ${grandTotalObt} / ${grandTotalMax}</div>
                      <div style="font-size:10px; font-weight:bold; color:#222; margin-bottom:12px;">(${numberToWords(grandTotalObt)})</div>

                      <div style="font-weight:900; margin-bottom:12px;">Overall % : ${avgPercentage.toFixed(2)}%</div>

                      <div style="font-weight:900; margin-bottom:12px;">
                        Result : <span style="color:${isPass ? "#117a37" : "#c0392b"};">${statusText}</span>
                      </div>

                      <div style="font-weight:900; margin-bottom:12px;">Grade : ${gradeLabel}</div>

                      <div style="text-align:center; margin-top:16px;">
                        ${
                          info.qr
                            ? `<img src="${info.qr}" crossorigin="anonymous" style="width:90px; height:90px; object-fit:contain; border:1px solid #bbb; padding:3px; background:#fff;" />`
                            : `<div style="width:90px; height:90px; margin:0 auto; border:1px solid #bbb; display:flex; align-items:center; justify-content:center; font-size:9px; color:#666;">QR CODE</div>`
                        }
                      </div>
                    </td>`
                  : ""
              }
            </tr>`
            )
            .join("")}

          <tr>
            <td style="height:26px;">&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            <td>&nbsp;</td>
            ${combinedRows.length === 0 ? `<td>-</td>` : ""}
          </tr>
        </tbody>
      </table>
    </div>

    <!-- FOOTER: ISO BADGE | EXAM CONTROLLER | STAMP | DIRECTOR -->
    <div style="display:flex; align-items:flex-end; justify-content:space-between; margin-top:12px; gap:8px;">

      <!-- LEFT: ISO 9001:2015 BADGE -->
      <div style="width:125px; flex-shrink:0;">
        <svg viewBox="0 0 130 130" style="width:110px; height:110px;">
          <circle cx="65" cy="65" r="58" fill="#fff" stroke="#1860b5" stroke-width="5"/>
          <circle cx="65" cy="65" r="46" fill="#1860b5"/>
          <circle cx="65" cy="65" r="36" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="3,2"/>
          <text x="65" y="21" text-anchor="middle" fill="#1860b5" font-size="11" font-weight="bold" font-family="Arial, sans-serif">CERTIFIED</text>
          <text x="65" y="64" text-anchor="middle" fill="#fff" font-size="25" font-weight="900" font-family="Arial, sans-serif">ISO</text>
          <text x="65" y="81" text-anchor="middle" fill="#fff" font-size="11" font-weight="bold" font-family="Arial, sans-serif">9001:2015</text>
          <text x="65" y="116" text-anchor="middle" fill="#1860b5" font-size="11" font-weight="bold" font-family="Arial, sans-serif">COMPANY</text>
        </svg>
      </div>

      <!-- RIGHT SIDE: SIGNATURES + VERIFY URL + GRADING SCALE -->
      <div style="flex:1;">
        <div style="display:flex; align-items:flex-end; justify-content:space-around; margin-bottom:8px;">

          <!-- EXAM CONTROLLER -->
          <div style="text-align:center; width:145px;">
            <div style="height:40px; display:flex; align-items:flex-end; justify-content:center;">
              ${
                info.examControllerSignature
                  ? `<img src="${info.examControllerSignature}" crossorigin="anonymous" style="max-height:38px; max-width:130px; object-fit:contain; mix-blend-mode:multiply;" />`
                  : ""
              }
            </div>
            <div style="font-size:11px; font-weight:bold; color:#111; border-top:1px solid #888; padding-top:2px;">
              ${info.examControllerName || "M. K. Singh"}
            </div>
            <div style="font-size:10px; font-weight:bold; color:#333;">(Exam Controller)</div>
          </div>

          <!-- DIRECTOR STAMP -->
          <div style="width:82px; text-align:center;">
            ${
              info.instituteStamp
                ? `<img src="${info.instituteStamp}" crossorigin="anonymous" style="width:78px; height:78px; object-fit:contain;" />`
                : `<svg viewBox="0 0 100 100" style="width:76px; height:76px;">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="#18389c" stroke-width="2.5"/>
                    <circle cx="50" cy="50" r="37" fill="none" stroke="#18389c" stroke-width="1"/>
                    <text x="50" y="54" text-anchor="middle" fill="#a80e0e" font-size="13" font-weight="900" font-family="Arial, sans-serif">DIRECTOR</text>
                  </svg>`
            }
          </div>

          <!-- DIRECTOR SIGNATURE -->
          <div style="text-align:center; width:145px;">
            <div style="height:40px; display:flex; align-items:flex-end; justify-content:center;">
              ${
                info.principalSignature
                  ? `<img src="${info.principalSignature}" crossorigin="anonymous" style="max-height:38px; max-width:130px; object-fit:contain; mix-blend-mode:multiply;" />`
                  : ""
              }
            </div>
            <div style="font-size:11px; font-weight:bold; color:#111; border-top:1px solid #888; padding-top:2px;">
              ${info.directorName || "Director"}
            </div>
            <div style="font-size:10px; font-weight:bold; color:#333;">(Director)</div>
          </div>

        </div>

        <!-- VERIFY URL -->
        <div style="text-align:center; font-size:11px; font-weight:bold; color:#111; margin-bottom:4px;">
          To verify this certificate visit : <span style="color:#0b2c5e;">${info.instituteWebsite || "http://hitechdigitaleducation.nlceindia.com"}</span>
        </div>

        <!-- GRADING SCALE BAR -->
        <table style="width:100%; border-collapse:collapse; font-size:11px; text-align:center; border:1px solid #777;">
          <tr style="background:#9a9a9a; color:#fff; font-weight:bold;">
            <td style="padding:3px; border:1px solid #777; width:25%;">Excellent</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Good</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Fair</td>
            <td style="padding:3px; border:1px solid #777; width:25%;">Satisfactory</td>
          </tr>
          <tr style="background:#fff; color:#111; font-weight:bold;">
            <td style="padding:3px; border:1px solid #777;">80% - 100%</td>
            <td style="padding:3px; border:1px solid #777;">70% - 79.9%</td>
            <td style="padding:3px; border:1px solid #777;">60% - 69.9%</td>
            <td style="padding:3px; border:1px solid #777;">50% - 59.9%</td>
          </tr>
        </table>
      </div>

    </div>

  </div>
</div>

</body>
</html>`;
};