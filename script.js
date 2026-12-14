const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", function () {
    // 1. initialization
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(function (tooltipTriggerEl) {
        new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // ==========================================
    // 2. REVIEWS PAGE:变大，auto更新
    // ==========================================
    const marqueeWrapper = document.getElementById("reviewsMarquee");
    const marqueeTrack = document.getElementById("reviews-list");

    if (marqueeWrapper && marqueeTrack) {
        const originalCards = Array.from(marqueeTrack.children);
        originalCards.forEach(function (card) {
            const clone = card.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            marqueeTrack.appendChild(clone);
        });

        function updateCenterCard() {
            const wrapperRect = marqueeWrapper.getBoundingClientRect();
            const wrapperCenter = wrapperRect.left + wrapperRect.width / 2;
            const slides = marqueeTrack.querySelectorAll(".review-slide");

            let closestSlide = null;
            let minDistance = Infinity;

            slides.forEach(function (slide) {
                const rect = slide.getBoundingClientRect();
                const slideCenter = rect.left + rect.width / 2;
                const distance = Math.abs(wrapperCenter - slideCenter);

                if (distance < minDistance) {
                    minDistance = distance;
                    closestSlide = slide;
                }
            });

            slides.forEach(function (slide) {
                if (slide === closestSlide) {
                    slide.classList.add("is-center");
                } else {
                    slide.classList.remove("is-center");
                }
            });

            requestAnimationFrame(updateCenterCard);
        }

        if (!reduceMotion) {
            requestAnimationFrame(updateCenterCard);
        }
    }

    const starPicker = document.getElementById("star-picker");
    const reviewForm = document.getElementById("review-form");

    if (starPicker && reviewForm) {
        let selectedRating = 5;
        const stars = starPicker.querySelectorAll(".star");

        stars.forEach(function (star) {
            star.addEventListener("click", function () {
                selectedRating = parseInt(this.getAttribute("data-val"));
                stars.forEach(function (s, idx) {
                    if (idx < selectedRating) {
                        s.classList.remove("text-secondary");
                        s.classList.add("text-warning");
                    } else {
                        s.classList.remove("text-warning");
                        s.classList.add("text-secondary");
                    }
                });
            });
        });

        reviewForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!reviewForm.checkValidity()) {
                event.stopPropagation();
                reviewForm.classList.add("was-validated");
                return;
            }

            const nameVal = document.getElementById("rev-name").value.trim();
            const roleVal = document.getElementById("rev-role").value;
            const msgVal = document.getElementById("rev-message").value.trim();
            const starString = "&#9733;".repeat(selectedRating) + "&#9734;".repeat(5 - selectedRating);

            const reviewsList = document.getElementById("reviews-list");
            if (reviewsList) {
                const cardHTML = `
                    <div class="card border-0 shadow-sm h-100 p-4" style="background-color: var(--brand-card); border-radius: 14px;">
                        <div class="card-body p-0">
                            <div class="d-flex align-items-center mb-3">
                                <div class="rounded-circle border border-dark d-flex align-items-center justify-content-center me-3" style="width: 44px; height: 44px;">
                                    <i class="bi bi-person fs-5"></i>
                                </div>
                                <div>
                                    <h2 class="h4 fw-bold mb-0">${escapeHTML(nameVal)}</h2>
                                    <small class="text-body-secondary">1 review</small>
                                </div>
                            </div>
                            <p class="fst-italic fw-semibold mb-1">${escapeHTML(roleVal)}</p>
                            <p class="small text-warning mb-2">${starString} <span class="text-body-secondary ms-1">Just now</span></p>
                            <p class="card-text mb-0">${escapeHTML(msgVal)}</p>
                        </div>
                    </div>
                `;

                // 同步插入原始轨道与克隆轨道，保持连续无缝循环
                const newSlide1 = document.createElement("div");
                newSlide1.className = "review-slide";
                newSlide1.innerHTML = cardHTML;
                reviewsList.prepend(newSlide1);

                const newSlide2 = newSlide1.cloneNode(true);
                newSlide2.setAttribute("aria-hidden", "true");
                reviewsList.appendChild(newSlide2);
            }

            const revThanks = document.getElementById("rev-thanks");
            if (revThanks) {
                revThanks.classList.remove("d-none");
            }

            // sumbit过后出纸屑 老师教的extra
            if (typeof confetti === "function") {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.7 },
                    colors: ["#A8845B", "#24150E", "#DCCBB3"],
                    disableForReducedMotion: true
                });
            }

            reviewForm.reset();
            reviewForm.classList.remove("was-validated");
        });
    }

    // ==========================================
    // 3. RESERVATION PAGE: delete /edit/save/view details
    // ==========================================
    const resForm = document.getElementById("reservation-form");
    const viewCreate = document.getElementById("view-create");
    const viewResults = document.getElementById("view-results");
    const viewDetail = document.getElementById("view-detail");

    if (resForm && viewCreate && viewResults && viewDetail) {
        const defaultRecords = [
            {
                name: "Jia Ying",
                interest: "Prototyping",
                message: "Good Good",
                email: "jiaying@roti.canai",
                phone: "012-3456789",
                date: "2026-08-04",
                time: "17:00",
                received: "1 August, 10:07am"
            },
            {
                name: "Sarah Lim",
                interest: "Table Reservation",
                message: "Window seat for 4 guests please.",
                email: "sarah.lim@gmail.com",
                phone: "012-8899234",
                date: "2026-08-05",
                time: "14:30",
                received: "3 August, 11:20am"
            },
            {
                name: "Daniel Tan",
                interest: "Private Event / Catering",
                message: "Enquiring about weekend brunch booking.",
                email: "daniel.tan@yahoo.com",
                phone: "016-5544321",
                date: "2026-08-06",
                time: "10:00",
                received: "5 August, 01:45pm"
            },
            {
                name: "Jason Wong",
                interest: "Menu & Dietary Inquiry",
                message: "Do you have dairy-free oat milk options?",
                email: "jason.w@gmail.com",
                phone: "017-2233445",
                date: "2026-08-07",
                time: "16:15",
                received: "8 August, 03:10pm"
            },
            {
                name: "Roicy Chen",
                interest: "Table Reservation",
                message: "Birthday afternoon tea celebration.",
                email: "roicy.chen@gmail.com",
                phone: "011-23456789",
                date: "2026-08-08",
                time: "15:00",
                received: "25 August, 04:50pm"
            }
        ];

        let reservations = JSON.parse(localStorage.getItem("bramley_reservations_v2")) || defaultRecords;

        function saveToStorage() {
            localStorage.setItem("bramley_reservations_v2", JSON.stringify(reservations));
        }

        function showSection(sectionToShow) {
            viewCreate.classList.add("d-none");
            viewResults.classList.add("d-none");
            viewDetail.classList.add("d-none");
            sectionToShow.classList.remove("d-none");
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        function renderResultsList() {
            const container = document.getElementById("results-container");
            const totalText = document.getElementById("results-total");
            container.innerHTML = "";

            if (reservations.length === 0) {
                container.innerHTML = `
                    <div class="p-4 rounded-3 text-center" style="background-color: rgba(255, 255, 255, 0.35); border: 1px solid #DFD3C3;">
                        <p class="mb-0 text-body-secondary">No results found. Why not add something?</p>
                    </div>
                `;
                totalText.textContent = "Total 0";
                return;
            }

            reservations.forEach(function (item, index) {
                const rowBtn = document.createElement("button");
                rowBtn.type = "button";
                rowBtn.className = "btn text-start rounded-3 p-3 d-flex justify-content-between align-items-center w-100";
                rowBtn.style.backgroundColor = "rgba(255, 255, 255, 0.35)";
                rowBtn.style.border = "1px solid #DFD3C3";
                rowBtn.innerHTML = `
                    <span class="fw-bold" style="color: #24150E;">${escapeHTML(item.name)}</span>
                    <span class="small" style="color: #8C6A4A;">${escapeHTML(item.received)} &nbsp;&rsaquo;</span>
                `;
                rowBtn.addEventListener("click", function () {
                    openDetailView(index);
                });
                container.appendChild(rowBtn);
            });

            totalText.textContent = "Total " + reservations.length + " / Load more...";
        }

        function openDetailView(index) {
            const item = reservations[index];
            if (!item) return;

            document.getElementById("detail-index").value = index;
            document.getElementById("detail-received").textContent = "Received: " + item.received;
            document.getElementById("detail-date").value = item.date;
            document.getElementById("detail-time").value = item.time;
            document.getElementById("detail-name").value = item.name;
            document.getElementById("detail-interest").value = item.interest;
            document.getElementById("detail-message").value = item.message;
            document.getElementById("detail-email").value = item.email;
            document.getElementById("detail-phone").value = item.phone;

            setDetailEditMode(false);
            document.getElementById("edit-saved-toast").classList.add("d-none");
            showSection(viewDetail);
        }

        function setDetailEditMode(isEditing) {
            const fieldIds = ["detail-date", "detail-time", "detail-name", "detail-interest", "detail-message", "detail-email", "detail-phone"];
            fieldIds.forEach(function (id) {
                const el = document.getElementById(id);
                el.disabled = !isEditing;
                if (id !== "detail-date" && id !== "detail-time") {
                    el.style.backgroundColor = isEditing ? "rgba(226, 215, 200, 0.75)" : "rgba(226, 215, 200, 0.45)";
                }
            });

            const btnEdit = document.getElementById("btn-edit-mode");
            const btnSave = document.getElementById("btn-save-mode");
            const btnDelete = document.getElementById("btn-delete-link");

            if (isEditing) {
                btnEdit.classList.add("d-none");
                btnDelete.classList.add("d-none");
                btnSave.classList.remove("d-none");
            } else {
                btnEdit.classList.remove("d-none");
                btnDelete.classList.remove("d-none");
                btnSave.classList.add("d-none");
            }
        }

        function getFormattedTimestamp() {
            const now = new Date();
            const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const day = now.getDate();
            const month = months[now.getMonth()];
            let hours = now.getHours();
            const minutes = String(now.getMinutes()).padStart(2, "0");
            const ampm = hours >= 12 ? "pm" : "am";
            hours = hours % 12 || 12;
            return `${day} ${month}, ${hours}:${minutes}${ampm}`;
        }

        resForm.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!resForm.checkValidity()) {
                event.stopPropagation();
                resForm.classList.add("was-validated");
                return;
            }

            const newEntry = {
                name: document.getElementById("res-name").value.trim(),
                interest: document.getElementById("res-interest").value,
                message: document.getElementById("res-message").value.trim(),
                email: document.getElementById("res-email").value.trim(),
                phone: document.getElementById("res-phone").value.trim(),
                date: document.getElementById("res-date").value,
                time: document.getElementById("res-time").value,
                received: getFormattedTimestamp()
            };

            reservations.unshift(newEntry);
            saveToStorage();

            const resThanks = document.getElementById("res-thanks");
            resThanks.classList.remove("d-none");
            resThanks.classList.add("d-flex");

            // 提交预约成功后触发品牌色五彩纸屑
            if (typeof confetti === "function") {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.7 },
                    colors: ["#A8845B", "#24150E", "#DCCBB3"],
                    disableForReducedMotion: true
                });
            }

            resForm.reset();
            resForm.classList.remove("was-validated");
        });

        document.getElementById("btn-to-results").addEventListener("click", function () {
            renderResultsList();
            showSection(viewResults);
        });

        document.getElementById("btn-back-form").addEventListener("click", function () {
            showSection(viewCreate);
        });

        document.getElementById("btn-back-list").addEventListener("click", function () {
            renderResultsList();
            showSection(viewResults);
        });

        document.getElementById("btn-edit-mode").addEventListener("click", function () {
            setDetailEditMode(true);
            document.getElementById("edit-saved-toast").classList.add("d-none");
        });

        document.getElementById("btn-save-mode").addEventListener("click", function () {
            const idx = parseInt(document.getElementById("detail-index").value);
            if (reservations[idx]) {
                reservations[idx].date = document.getElementById("detail-date").value;
                reservations[idx].time = document.getElementById("detail-time").value;
                reservations[idx].name = document.getElementById("detail-name").value.trim();
                reservations[idx].interest = document.getElementById("detail-interest").value;
                reservations[idx].message = document.getElementById("detail-message").value.trim();
                reservations[idx].email = document.getElementById("detail-email").value.trim();
                reservations[idx].phone = document.getElementById("detail-phone").value.trim();
                saveToStorage();
            }
            setDetailEditMode(false);
            document.getElementById("edit-saved-toast").classList.remove("d-none");
        });

        document.getElementById("btn-confirm-delete").addEventListener("click", function () {
            const idx = parseInt(document.getElementById("detail-index").value);
            reservations.splice(idx, 1);
            saveToStorage();

            const modalEl = document.getElementById("deleteConfirmModal");
            const modalInstance = bootstrap.Modal.getInstance(modalEl);
            if (modalInstance) {
                modalInstance.hide();
            }
            renderResultsList();
            showSection(viewResults);
        });
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});