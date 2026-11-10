-- Tables created after 0001 need the updated_at trigger added explicitly.
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.calendar_feeds FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
