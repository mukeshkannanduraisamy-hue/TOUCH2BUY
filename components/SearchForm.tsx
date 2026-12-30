import Form from "next/form";
import { MAX_QUERY } from "@/lib/filters";
import { Icon } from "./Icon";

export function SearchForm({ id }: { id: string }) {
  return (
    <Form className="search" role="search" action="/shop">
      <label className="sr" htmlFor={id}>Search products</label>
      <Icon name="search" />
      <input id={id} name="q" type="search" placeholder="Search kurtas, sarees, linen" autoComplete="off" maxLength={MAX_QUERY} />
    </Form>
  );
}
