// Zijn zwaard in de films van de tuin en de val: die gebruiken losse zinnen en geen gesprek (S.praten), dus heldlijf.js ziet ze niet. Hier stopt hij het zelf weg.
// filmSchede: weg zolang deze film loopt. praatSchede: na de film begint er meteen een gesprek. Dan blijft het gewoon zitten, anders trekt hij het tussendoor en stopt hij het een halve tel later weer weg. Na dat gesprek pakt hij het rustig, en slaan trekt het meteen (net als bij elk ander gesprek)
export const filmSchede = (S, f) => S.fig?.toneel?.zwaardIn(() => !!f && S.riool.film === f);
export const praatSchede = S => { const n = S.fig?.toneel; if (!n?.houd) return; n.houd = null; if (n.hadZwaard) n.zacht = S.held.praatWeg = true; };
