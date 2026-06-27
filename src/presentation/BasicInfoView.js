export function renderBasicInfoView(container, dateKey, basicInfo, handlers) {
  container.innerHTML = `
    <section class="section">
      <div class="topbar section-topbar">
        <div class="date-heading">
          <h2>基本情報</h2>
          <span>${dateKey}</span>
        </div>
        <div class="toolbar">
          <button type="button" data-action="prev-day">前へ</button>
          <button type="button" data-action="today">今日</button>
          <button type="button" data-action="next-day">次へ</button>
        </div>
      </div>
      <form class="form-grid" data-basic-form>
        <label>患者数<input name="patientCount" type="number" min="0" value="${basicInfo.patientCount}"></label>
        <label>点滴患者数<input name="infusionPatientCount" type="number" min="0" value="${basicInfo.infusionPatientCount}"></label>
        <label>重症者数<input name="severePatientCount" type="number" min="0" value="${basicInfo.severePatientCount}"></label>
        <div class="full inline-actions"><button class="primary" type="submit">保存</button></div>
      </form>
    </section>
  `;
  container.querySelector("[data-basic-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    handlers.onSaveBasicInfo({
      patientCount: formData.get("patientCount"),
      infusionPatientCount: formData.get("infusionPatientCount"),
      severePatientCount: formData.get("severePatientCount"),
    });
  });
  container.querySelector('[data-action="prev-day"]').addEventListener("click", handlers.onPrevDay);
  container.querySelector('[data-action="today"]').addEventListener("click", handlers.onToday);
  container.querySelector('[data-action="next-day"]').addEventListener("click", handlers.onNextDay);
}
