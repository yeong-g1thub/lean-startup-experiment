
// Feature Flag 설정
const FEATURE_FLAGS = {
    progressVisualTest: true
};

// 사용자별 실험 그룹 배정
function assignExperimentGroup() {
    let group = localStorage.getItem("experimentGroup");

    if (!group) {
        group = Math.random() < 0.5 ? "A" : "B";
        localStorage.setItem("experimentGroup", group);
    }

    return group;
}

// 현재 사용자 그룹 확인
function getExperimentGroup() {
    if (!FEATURE_FLAGS.progressVisualTest) {
        return "A";
    }

    return assignExperimentGroup();
}

// 화면 표시 방식 결정
function showProgress(progress) {
    const group = getExperimentGroup();
    const area = document.getElementById("progress-area");

    if (group === "A") {
        area.innerHTML = `
            <h2>진행률 ${progress}%</h2>
        `;
    } else {
        area.innerHTML = `
            <h2>학습 진행률</h2>
            <progress value="${progress}" max="100"></progress>
            <p>${progress}% 완료</p>
        `;
    }
}
