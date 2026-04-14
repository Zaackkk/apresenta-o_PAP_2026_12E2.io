const revealItems = document.querySelectorAll(".reveal");
const stackCards = Array.from(document.querySelectorAll(".stack-card"));
const selectorPills = Array.from(document.querySelectorAll(".selector-pill"));
const stackScroller = document.querySelector(".stack-scroller");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

function updateStackCards() {
  let activeIndex = 0;

  if (window.innerWidth <= 980 || prefersReducedMotion) {
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    stackCards.forEach((card) => {
      card.classList.add("is-active");
      card.classList.remove("is-past", "is-next");
    });

    stackCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.top - window.innerHeight * 0.24);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    updateSelector(closestIndex);
    return;
  }

  if (!stackScroller) {
    return;
  }

  const rect = stackScroller.getBoundingClientRect();
  const travel = Math.max(rect.height - window.innerHeight, 1);
  const progress = Math.min(Math.max((-rect.top + window.innerHeight * 0.28) / travel, 0), 0.999);
  activeIndex = Math.min(stackCards.length - 1, Math.floor(progress * stackCards.length));

  stackCards.forEach((card, index) => {
    card.classList.remove("is-active", "is-past", "is-next");
    if (index < activeIndex) {
      card.classList.add("is-past");
    } else if (index === activeIndex) {
      card.classList.add("is-active");
    } else {
      card.classList.add("is-next");
    }
  });

  updateSelector(activeIndex);
}

function updateSelector(activeIndex) {
  selectorPills.forEach((pill, index) => {
    pill.classList.toggle("is-current", index === activeIndex);
  });
}

updateStackCards();

selectorPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    const targetStep = Number(pill.dataset.targetStep);
    if (Number.isNaN(targetStep)) {
      return;
    }

    if (window.innerWidth <= 980 || prefersReducedMotion) {
      const targetCard = stackCards[targetStep];
      targetCard?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (!stackScroller || stackCards.length <= 1) {
      return;
    }

    const maxScrollable = Math.max(stackScroller.offsetHeight - window.innerHeight, 0);
    const sectionTop = window.scrollY + stackScroller.getBoundingClientRect().top;
    const targetProgress = targetStep / stackCards.length;
    const targetScroll = sectionTop + maxScrollable * targetProgress - window.innerHeight * 0.28;

    window.scrollTo({
      top: Math.max(targetScroll, 0),
      behavior: "smooth",
    });
  });
});

let ticking = false;

window.addEventListener("scroll", () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateStackCards();
      ticking = false;
    });
    ticking = true;
  }
});

window.addEventListener("resize", updateStackCards);
