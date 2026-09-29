
package menu

import (
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/rsaas/backend/internal/auth"
	"github.com/rsaas/backend/internal/httputil"
)

type Handler struct {
	svc *Service
}

func NewHandler(svc *Service) *Handler {
	return &Handler{svc: svc}
}

func (h *Handler) Routes() chi.Router {
	r := chi.NewRouter()

	r.Get("/categories", h.listCategories)
	r.Post("/categories", h.createCategory)
	r.Get("/categories/{id}", h.getCategory)
	r.Patch("/categories/{id}", h.updateCategory)
	r.Delete("/categories/{id}", h.deleteCategory)

	r.Get("/items", h.listItems)
	r.Post("/items", h.createItem)
	r.Get("/items/{id}", h.getItem)
	r.Patch("/items/{id}", h.updateItem)
	r.Delete("/items/{id}", h.deleteItem)

	r.Get("/items/{id}/modifiers", h.listGroups)
	r.Post("/items/{id}/modifiers", h.createGroup)
	r.Delete("/modifiers/groups/{id}", h.deleteGroup)
	r.Post("/modifiers", h.createModifier)
	r.Delete("/modifiers/{id}", h.deleteModifier)

	return r
}

func (h *Handler) PublicRoutes() chi.Router {
	r := chi.NewRouter()
	r.Get("/categories", h.listCategoriesPublic)
	r.Get("/items", h.listItemsPublic)
	r.Get("/items/{id}", h.getItemPublic)
	return r
}

func tenantFromCtx(w http.ResponseWriter, r *http.Request) (uuid.UUID, uuid.UUID, bool) {
	claims, ok := auth.ClaimsFromContext(r.Context())
	if !ok {
		httputil.Unauthorized(w, "no_claims", "missing claims")
		return uuid.Nil, uuid.Nil, false
	}
	if claims.TenantID == nil {
		httputil.Forbidden(w, "no_tenant", "tenant not resolved")
		return uuid.Nil, uuid.Nil, false
	}
	return *claims.TenantID, claims.UserID, true
}

func (h *Handler) createCategory(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CreateCategoryInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	c, err := h.svc.CreateCategory(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, c)
}

func (h *Handler) listCategories(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	cs, err := h.svc.ListCategories(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, cs)
}

func (h *Handler) getCategory(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	c, err := h.svc.GetCategory(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrCategoryNotFound) {
			httputil.NotFound(w, "not_found", "category not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, c)
}

func (h *Handler) updateCategory(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateCategoryInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	c, err := h.svc.UpdateCategory(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrCategoryNotFound) {
			httputil.NotFound(w, "not_found", "category not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, c)
}

func (h *Handler) deleteCategory(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.DeleteCategory(r.Context(), tid, uid, id); err != nil {
		if errors.Is(err, ErrCategoryNotFound) {
			httputil.NotFound(w, "not_found", "category not found")
			return
		}
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) createItem(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CreateItemInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	it, err := h.svc.CreateItem(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, it)
}

func (h *Handler) listItems(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	h.listItemsCommon(w, r, tid)
}

func (h *Handler) listItemsPublic(w http.ResponseWriter, r *http.Request) {
	tid, ok := h.publicTenant(w, r)
	if !ok {
		return
	}
	h.listItemsCommon(w, r, tid)
}

func (h *Handler) listItemsCommon(w http.ResponseWriter, r *http.Request, tid uuid.UUID) {
	var categoryID *uuid.UUID
	if v := r.URL.Query().Get("category_id"); v != "" {
		parsed, err := uuid.Parse(v)
		if err != nil {
			httputil.BadRequest(w, "invalid_category", "invalid category_id")
			return
		}
		categoryID = &parsed
	}
	availableOnly := r.URL.Query().Get("available") == "true"

	items, err := h.svc.ListItems(r.Context(), tid, categoryID, availableOnly)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, items)
}

func (h *Handler) getItem(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	h.getItemCommon(w, r, tid)
}

func (h *Handler) getItemPublic(w http.ResponseWriter, r *http.Request) {
	tid, ok := h.publicTenant(w, r)
	if !ok {
		return
	}
	h.getItemCommon(w, r, tid)
}

func (h *Handler) getItemCommon(w http.ResponseWriter, r *http.Request, tid uuid.UUID) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	it, err := h.svc.GetItemWithModifiers(r.Context(), tid, id)
	if err != nil {
		if errors.Is(err, ErrItemNotFound) {
			httputil.NotFound(w, "not_found", "item not found")
			return
		}
		httputil.Internal(w, "get_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, it)
}

func (h *Handler) updateItem(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	var in UpdateItemInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	it, err := h.svc.UpdateItem(r.Context(), tid, uid, id, in)
	if err != nil {
		if errors.Is(err, ErrItemNotFound) {
			httputil.NotFound(w, "not_found", "item not found")
			return
		}
		httputil.BadRequest(w, "update_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, it)
}

func (h *Handler) deleteItem(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.DeleteItem(r.Context(), tid, uid, id); err != nil {
		if errors.Is(err, ErrItemNotFound) {
			httputil.NotFound(w, "not_found", "item not found")
			return
		}
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) createGroup(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	itemID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	var in CreateModifierGroupInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	in.ItemID = itemID
	g, err := h.svc.CreateModifierGroup(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, g)
}

func (h *Handler) listGroups(w http.ResponseWriter, r *http.Request) {
	tid, _, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	itemID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid item id")
		return
	}
	groups, err := h.svc.ListModifierGroups(r.Context(), tid, itemID)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, groups)
}

func (h *Handler) deleteGroup(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.DeleteModifierGroup(r.Context(), tid, uid, id); err != nil {
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) createModifier(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	var in CreateModifierInput
	if err := httputil.DecodeJSON(r, &in); err != nil {
		httputil.BadRequest(w, "invalid_body", err.Error())
		return
	}
	m, err := h.svc.CreateModifier(r.Context(), tid, uid, in)
	if err != nil {
		httputil.BadRequest(w, "create_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusCreated, m)
}

func (h *Handler) deleteModifier(w http.ResponseWriter, r *http.Request) {
	tid, uid, ok := tenantFromCtx(w, r)
	if !ok {
		return
	}
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		httputil.BadRequest(w, "invalid_id", "invalid id")
		return
	}
	if err := h.svc.DeleteModifier(r.Context(), tid, uid, id); err != nil {
		httputil.Internal(w, "delete_failed", err.Error())
		return
	}
	httputil.NoContent(w)
}

func (h *Handler) publicTenant(w http.ResponseWriter, r *http.Request) (uuid.UUID, bool) {
	v := r.URL.Query().Get("tenant")
	if v == "" {
		v = r.Header.Get("X-Tenant-ID")
	}
	if v == "" {
		httputil.BadRequest(w, "tenant_required", "tenant query or X-Tenant-ID header required")
		return uuid.Nil, false
	}
	tid, err := uuid.Parse(v)
	if err != nil {
		httputil.BadRequest(w, "invalid_tenant", "invalid tenant id")
		return uuid.Nil, false
	}
	return tid, true
}

func (h *Handler) listCategoriesPublic(w http.ResponseWriter, r *http.Request) {
	tid, ok := h.publicTenant(w, r)
	if !ok {
		return
	}
	cs, err := h.svc.ListCategories(r.Context(), tid)
	if err != nil {
		httputil.Internal(w, "list_failed", err.Error())
		return
	}
	httputil.JSON(w, http.StatusOK, cs)
}
