const bosses = {
  "大腳": 4, "夫人": 4, "海賊": 4, "茉莉": 4, "麥肯": 4, "黑虎": 4,
  "飛1": 4, "飛2": 4, "飛3": 4, "飛4": 4, "卡王": 4, "尼羅德": 4, "殺戮者": 4,
  "狼王": 8, "巨鱷": 8, "頭目": 8, "蛇女": 8, "烏勒": 8, "奈克": 8,
  "巨人": 12
};

const countdowns = {};
const audio = document.getElementById("alarm-audio");

function createBossButtons(groupHour, containerId) {
  const container = document.getElementById(containerId);
  Object.entries(bosses).forEach(([name, hour]) => {
    if (hour === groupHour) {
      const row = document.createElement("div");
      row.className = "boss-row";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      const btn = document.createElement("button");
      btn.textContent = name;
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "1530";
      btn.onclick = () => setAlarm(name, hour * 3600, btn, checkbox.checked, input);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") manualInput(name, hour, btn, input.value, checkbox.checked);
      });
      row.appendChild(checkbox);
      row.appendChild(btn);
      row.appendChild(input);
      container.appendChild(row);
    }
  });
}

function setAlarm(name, delay, btn, checked, inputEl) {
  if (checked) delay -= (bosses[name] / 2) * 3600;
  if (inputEl) inputEl.value = new Date().toTimeString().slice(0,5).replace(":", "");
  const endTime = Date.now() + delay * 1000;
  countdowns[name] = { endTime, btn };
  btn.style.backgroundColor = "#ffcccc";
  localStorage.setItem("countdowns", JSON.stringify(countdowns));
}

function cancelAll() {
  Object.values(countdowns).forEach(({ btn }) => {
    btn.textContent = btn.textContent.split("（")[0];
    btn.style.backgroundColor = "";
  });
  Object.keys(countdowns).forEach(k => delete countdowns[k]);
  localStorage.removeItem("countdowns");
}

function manualInput(name, hour, btn, val, checked) {
  if (!/^[0-2][0-9][0-5][0-9]$/.test(val)) return alert("請輸入有效時間（例如 1530）");
  const now = new Date();
  const kill = new Date(now.getFullYear(), now.getMonth(), now.getDate(), val.slice(0,2), val.slice(2));
  let appear = new Date(kill.getTime() + hour * 3600 * 1000);
  if (appear < now) appear.setDate(appear.getDate() + 1);
  let delay = (appear - now) / 1000;
  if (checked) delay -= (hour / 2) * 3600;
  setAlarm(name, delay, btn, false, null);
}

function updateCountdowns() {
  const now = Date.now();
  let nearest = [];
  Object.entries(countdowns).forEach(([name, { endTime, btn }]) => {
    const remain = Math.floor((endTime - now) / 1000);
    if (remain > 0) {
      btn.textContent = `${name}（${new Date(remain * 1000).toISOString().substr(11, 8)}）`;
      if (remain <= 600) btn.style.color = "red";
      else btn.style.color = "black";
      nearest.push([name, remain]);
    } else {
      btn.textContent = `${name}（已過 ${new Date(-remain * 1000).toISOString().substr(11, 8)}）`;
      btn.style.color = "green";
    }
  });
  nearest.sort((a,b) => a[1] - b[1]);
  document.getElementById("nearest").textContent = nearest.length ?
    "最近倒數結束的王：\n" + nearest.slice(0,5).map(e => `${e[0]}（${new Date(e[1]*1000).toISOString().substr(11,8)}）`).join("\n")
    : "最近倒數結束的王：無";
}

setInterval(updateCountdowns, 1000);
document.getElementById("cancel-all").onclick = cancelAll;
createBossButtons(4, "group-4h");
createBossButtons(8, "group-8h");
createBossButtons(12, "group-12h");
