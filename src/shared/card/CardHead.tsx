import { FC, ReactNode } from "react";
import { CardHeader } from "reactstrap";

const CardHead: FC<{ title: string; subtitle?: string; extra?: ReactNode }> = ({ title, subtitle, extra }) => {
  return (
    <CardHeader>
      <div>
        {title && <h4 className="card-title">{title}</h4>}
        {subtitle && <span className="card-subtitle">{subtitle}</span>}
      </div>
      {extra && extra}
    </CardHeader>
  );
};

export default CardHead;
