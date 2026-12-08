(() => {
      const toggle = document.querySelector(".nav-toggle");
        const nav = document.getElementById("nav-pills");
          const backdrop = document.querySelector(".nav-backdrop");

            if (!toggle || !nav || !backdrop) return;

              const closeMenu = (restoreFocus = false) => {
                  document.body.classList.remove("nav-open");
                      toggle.setAttribute("aria-expanded", "false");
                          toggle.setAttribute("aria-label", "Abrir menú de navegación");
                              backdrop.hidden = true;
                                  if (restoreFocus) toggle.focus();
                                    };

                                      const openMenu = () => {
                                          document.body.classList.add("nav-open");
                                              toggle.setAttribute("aria-expanded", "true");
                                                  toggle.setAttribute("aria-label", "Cerrar menú de navegación");
                                                      backdrop.hidden = false;
                                                          nav.querySelector("a")?.focus();
                                                            };

                                                              toggle.addEventListener("click", () => {
                                                                  if (toggle.getAttribute("aria-expanded") === "true") {
                                                                        closeMenu(true);
                                                                            } else {
                                                                                  openMenu();
                                                                                      }
                                                                                        });

                                                                                          backdrop.addEventListener("click", () => closeMenu(true));
                                                                                            nav.addEventListener("click", (event) => {
                                                                                                    if (event.target.closest("a")) closeMenu();
                                                                                                      });

                                                                                                        document.addEventListener("keydown", (event) => {
                                                                                                                if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
                                                                                                                      closeMenu(true);
                                                                                                                          }
                                                                                                                            });

                                                                                                                              window.matchMedia("(min-width: 701px)").addEventListener("change", (event) => {
                                                                                                                                    if (event.matches) closeMenu();
                                                                                                                                      });
                                                                                                                                      })();
                                                                                                                                      
                                                                                                                              })
                                                                                                        }
                                                                                            })
})