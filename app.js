
const STORAGE_KEY = "studyTrackerData";

// Feature Flag
const FEATURE_FLAGS = {
    progressVisualTest: true
};

let currentUser = localStorage.getItem("currentUser") || "U01";

let experimentData = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}"
);

// 사용자별 데이터 초기화
function initializeUser(userId) {

    if (!experimentData[userId]) {

        experimentData[userId] = {
            group: Math.random() < 0.5 ? "A" : "B",
            tasks: [],
            events: [],
            visits: 0
        };

    }

    currentUser = userId;

    experimentData[userId].visits++;

    saveData();

    render();
}

// 현재 사용자 데이터
function getUserData() {
    return experimentData[currentUser];
}

// 데이터 저장
function saveData() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(experimentData)
    );
}

// 행동 기록
function recordEvent(eventName) {

    const user = getUserData();

    user.events.push({
        event: eventName,
        group: user.group,
        date: new Date().toISOString()
    });

    saveData();
}

// 사용자 적용
document.getElementById("startTest")
    .addEventListener("click", () => {

        const userId = document
            .getElementById("userId")
            .value.trim();

        if (!userId) {
            alert("사용자 ID를 입력하세요.");
            return;
        }

        initializeUser(userId);
    });

// 학습 목표 등록
document.getElementById("addButton")
    .addEventListener("click", () => {

        const subject = document
            .getElementById("subject")
            .value.trim();

        const task = document
            .getElementById("task")
            .value.trim();

        if (!subject || !task) {
            alert("과목명과 학습 내용을 입력하세요.");
            return;
        }

        getUserData().tasks.push({
            id: Date.now(),
            subject: subject,
            task: task,
            completed: false
        });

        recordEvent("goal_created");

        document.getElementById("subject").value = "";
        document.getElementById("task").value = "";

        render();
    });

// 학습 완료 상태 변경
function toggleTask(id) {

    const task = getUserData().tasks.find(
        item => item.id === id
    );

    if (!task) return;

    task.completed = !task.completed;

    recordEvent(
        task.completed
            ? "study_completed"
            : "study_uncompleted"
    );

    render();
}

// 학습 목표 삭제
function deleteTask(id) {

    const user = getUserData();

    user.tasks = user.tasks.filter(
        item => item.id !== id
    );

    recordEvent("goal_deleted");

    render();
}

// 진행률 표시
function renderProgress() {

    const user = getUserData();
    const total = user.tasks.length;

    const completed = user.tasks.filter(
        task => task.completed
    ).length;

    const progress = total === 0
        ? 0
        : Math.round(completed / total * 100);

    const area = document.getElementById("progress-area");

    const group = FEATURE_FLAGS.progressVisualTest
        ? user.group
        : "A";

    if (group === "A") {

        area.innerHTML = `
            <h3>${progress}%</h3>
            <p>${completed} / ${total}개 완료</p>
        `;

    } else {

        area.innerHTML = `
            <h3>학습 달성률 ${progress}%</h3>

            <div class="progress-bar">
                <div
                    class="progress-fill"
                    style="width: ${progress}%"
                ></div>
            </div>

            <p>${completed} / ${total}개 완료</p>
        `;

    }
}

// 학습 목록 표시
function renderTasks() {

    const user = getUserData();
    const list = document.getElementById("taskList");

    list.innerHTML = "";

    user.tasks.forEach(task => {

        const li = document.createElement("li");

        li.className = "task-item" +
            (task.completed ? " completed" : "");

        const label = document.createElement("label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        label.appendChild(checkbox);

        label.append(
            ` ${task.subject} - ${task.task}`
        );

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "삭제";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.appendChild(label);
        li.appendChild(deleteButton);

        list.appendChild(li);

    });
}

// 전체 화면 갱신
function render() {

    const user = getUserData();

    document.getElementById("groupInfo").textContent =
        user.group;

    document.getElementById("visitCount").textContent =
        user.visits;

    document.getElementById("userInfo").textContent =
        "현재 테스트 사용자: " + currentUser;

    renderProgress();
    renderTasks();

}

// CSV 다운로드
document.getElementById("exportButton")
    .addEventListener("click", () => {

        const rows = [
            ["user_id", "group", "event", "date"]
        ];

        Object.entries(experimentData).forEach(
            ([userId, user]) => {

                user.events.forEach(event => {

                    rows.push([
                        userId,
                        event.group,
                        event.event,
                        event.date
                    ]);

                });

            }
        );

        const csv = "\uFEFF" + rows.map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

        const blob = new Blob(
            [csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "experiment-data.csv";

        link.click();

        URL.revokeObjectURL(url);
    });

// 최초 실행
initializeUser(currentUser);
recordEvent("visit");
