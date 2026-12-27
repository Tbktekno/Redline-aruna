// Single player, single-threaded WASM. Shared doubles avoid per-step allocations.
static mut STATE: [f64; 40] = [0.; 40];
#[no_mangle]
pub extern "C" fn buffer() -> *mut f64 {
    core::ptr::addr_of_mut!(STATE).cast()
}
fn brake(s: &mut [f64; 40], h: f64, on: bool, reverse: bool) -> f64 {
    let v = s[0];
    s[9] = (s[9] - h).max(0.);
    if !on || reverse || v < 2. {
        s[12..24].fill(0.);
        s[16..20].fill(v);
        s[9] = 0.;
        return if on && !reverse { 17f64.min(v / h) } else { 0. };
    }
    let lateral = (s[3] * v / 30.).clamp(-0.93, 0.93);
    let grip = (18.8 + 0.00065 * v * v)
        * (1. - 0.63 * lateral * lateral).sqrt()
        * (1. - 0.24 * s[4].abs() / 1.23);
    let count = (h * 2800. / v).ceil().max(1.) as usize;
    let dt = h / count as f64;
    let mut total = 0.;
    for i in 0..4 {
        let peak = grip
            * (if i < 2 { 1.13 } else { 0.87 })
            * (1. + (if i % 2 == 0 { 1. } else { -1. }) * lateral * 0.22);
        let mut w = if s[12 + i] > 0. { s[16 + i].min(v) } else { v };
        for _ in 0..count {
            let slip = (1. - w / v).clamp(0., 1.);
            let rate = if slip > 0.145 {
                s[9] = 0.12;
                -21.
            } else if slip < 0.105 {
                13.
            } else {
                0.
            };
            s[12 + i] = (s[12 + i] + rate * dt).clamp(0., 1.);
            let torque = 30. * s[12 + i] * if i < 2 { 1.12 } else { 0.88 };
            let force = peak * (slip / 0.105).min(1.) * (1. - 0.35 * (slip - 0.15).max(0.));
            w = (w + (force - torque) * dt * 9.).clamp(0., v);
            total += force;
        }
        s[16 + i] = w;
        s[20 + i] = 1. - w / v;
    }
    total / (4 * count) as f64
}
#[no_mangle]
pub extern "C" fn drive(h: f64, input: f64, buttons: i32, boost: f64) {
    if h <= 0. {
        return;
    }
    let s = unsafe { &mut *buffer().cast::<[f64; 40]>() };
    let (gas, braking, hand, rev) = (
        buttons & 1 != 0,
        buttons & 2 != 0,
        buttons & 4 != 0,
        buttons & 8 != 0,
    );
    let (v, angle, mut delta, mut turn, slip, mut dir) = (s[0], s[1], s[2], s[3], s[4], s[6]);
    let drift = hand
        && (input != 0. || delta != 0. || dir != 0.)
        && !rev
        && v > if s[8] != 0. { 7. } else { 10. };
    let decel = brake(s, h, braking, rev);
    let accel = if braking {
        -decel
    } else if !gas {
        -1.45
    } else {
        8.9f64.min(365. / v.max(1.)) * (1. - s[10] * 0.003) + boost * 4.3
    };
    let loss = if drift && !braking {
        17f64.min(2. + (v - 15.).max(0.) * 0.95)
    } else {
        0.
    };
    let speed = if rev {
        if braking && !gas {
            (v + 4. * h).min(9.)
        } else {
            (v - h * if gas { 12. } else { 4. }).max(0.)
        }
    } else {
        (v + h * (accel - 0.000235 * v * v - loss)).clamp(0., 94.)
    };
    let limit = 0.55f64
        .min((0.51 / (1. + (speed / 14.).powf(1.74)) + 0.023) * if drift { 1.48 } else { 1. });
    if !drift {
        dir = 0.;
        s[7] = 0.;
        let response = if input == 0. {
            16.
        } else if input * delta < 0. {
            13.
        } else {
            8.
        };
        delta += (input * limit - delta) * (1. - (-response * h).exp());
        if input == 0. && delta.abs() < 0.0005 {
            delta = 0.
        }
    } else if input == 0. {
        s[7] = 0.
    } else if s[7] > 0. {
        s[7] -= h
    } else if input * delta < 0. {
        let travel = 0.48f64.max(delta.abs() * 7.).max(limit * 6.) * h;
        if delta.abs() <= travel {
            delta = 0.;
            s[7] = 0.085
        } else {
            delta += input * travel
        }
    } else if delta.abs() < limit {
        delta += input * (limit - delta.abs()).min(h * limit * 3.8)
    }
    let k = delta.tan() / 2.802;
    s[24] = (2.802 * k).atan2(1. + 0.912 * k);
    s[25] = (2.802 * k).atan2(1. - 0.912 * k);
    let sign = if rev { -1. } else { 1. };
    let demand = sign * speed * k * 2.802 / (2.802 + 0.00155 * speed * speed);
    let cap = if drift {
        1.62f64.min(39. / speed.max(8.))
    } else {
        1.52f64.min(24. / speed.max(8.))
    };
    if drift && dir == 0. && slip.abs() > 0.15 {
        dir = slip.signum()
    }
    let counter = (-dir * delta / limit).clamp(0., 1.);
    let stable = !drift && input == 0.;
    let yaw = if stable {
        0.
    } else if dir != 0. {
        dir * (cap.min(slip.abs() * 1.8) * (1. - 0.62 * counter)).max(cap.min(dir * demand))
    } else {
        demand.clamp(-cap, cap)
    };
    turn += (yaw - turn)
        * (1.
            - (-h
                * if stable {
                    17.
                } else if drift {
                    10.
                } else {
                    12.
                })
            .exp());
    let lock = 70f64.to_radians();
    let effort = if dir != 0. {
        dir * (dir * demand / 1.32)
            .min(1.)
            .max((slip.abs() / lock).min(0.88 - 0.54 * counter))
    } else {
        (demand / 1.32).clamp(-1., 1.)
    };
    let target = if drift {
        lock * effort * ((speed - 7.) / 8.).clamp(0., 1.)
    } else {
        0.
    };
    let omega = if drift { 10. } else { 11. };
    let error = slip - target;
    let impulse = s[5] + omega * error;
    let decay = (-omega * h).exp();
    let next = (target + (error + h * impulse) * decay).clamp(-lock, lock);
    s[5] = (s[5] - h * omega * impulse) * decay;
    let travel = angle - slip
        + (if rev { std::f64::consts::PI } else { 0. })
        + sign * (1.21 * turn / speed.max(1.)).atan() * (1. - 3. * next.abs()).max(0.)
        + 0.5 * h * turn;
    s[0] = speed;
    s[1] = angle + h * turn + next - slip;
    s[2] = delta;
    s[3] = turn;
    s[4] = next;
    s[6] = dir;
    s[26] = speed * travel.sin();
    s[27] = speed * travel.cos();
    s[28] = accel;
}
