"use client";

import { Icon } from "../Icon";

export const PrintButton = () => <button className="btn" type="button" onClick={() => window.print()}><Icon name="printer" />Print</button>;
