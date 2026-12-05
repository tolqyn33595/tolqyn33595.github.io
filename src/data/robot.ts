export type SubsystemIcon = "drivetrain" | "intake" | "shooter" | "vision" | "frame";

export type RobotSubsystem = {
  code: string;
  icon: SubsystemIcon;
  /** Confirmed specifications as [label, value]. Empty until the team shares them. */
  specs: [label: string, value: string][];
  /** Short technology tags, e.g. "Mecanum". Empty until confirmed. */
  tags: string[];
};

// Subsystem names are translated in src/content.ts (`subsystems`), in the same order.
export const robotSubsystems: RobotSubsystem[] = [
  { code: "SYS-01", icon: "drivetrain", specs: [["Drive", "Mecanum · X-configuration"], ["Wheels", "4 Mecanum wheels"], ["Drive motors", "4 × goBILDA 312 RPM"], ["Transmission", "HTD 3M belt & pulley"], ["Belt length", "300 mm"]], tags: ["Mecanum", "HTD 3M"] },
  { code: "SYS-02", icon: "intake", specs: [["Intake", "Four-element active intake"], ["Hub", "Custom PLA 3D print"], ["Petals", "5 flexible plastic petals"], ["Motors", "2 × REV motors"], ["Transfer", "Reversible internal transfer"]], tags: ["Active intake", "PLA", "REV"] },
  { code: "SYS-03", icon: "shooter", specs: [["System", "Topspin shooter"], ["Motors", "2 × REV motors"], ["Added weights", "2 × total 184 g"]], tags: ["Topspin", "REV"] },
  { code: "SYS-04", icon: "vision", specs: [["Programming", "Java · Android Studio"], ["Platform", "FTC SDK"], ["Autonomous", "Tape references · details pending"]], tags: ["Java", "FTC SDK"] },
  { code: "SYS-05", icon: "frame", specs: [["Frame", "4 mm plywood"], ["Components", "PLA 3D printing"], ["Floor mechanism", "Servo floor flipper"], ["Ball stopper", "Servo-actuated"]], tags: ["Plywood", "PLA"] },
];
