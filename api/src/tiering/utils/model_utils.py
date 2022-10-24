from django.db.models.fields.related import ForeignObjectRel, RelatedField

# The following functions were taken from the following Stack Overflow thread:
# https://stackoverflow.com/questions/5503925/how-do-i-use-a-dictionary-to-update-fields-in-django-models


def is_simple_editable_field(field):
    """ Return True if this field should be editable, else return False """

    return (
        field.editable
        and not field.primary_key
        and not isinstance(field, (ForeignObjectRel, RelatedField))
    )


def update_model_from_dict(instance, attrs, commit=False, update_certain_fields=False):
    """ Update a Django Model using a dictionary.
        Only saves if you pass commit=True """

    allowed_field_names = []

    if update_certain_fields:
        allowed_field_names = attrs.keys()
    else:
        allowed_field_names = {
            f.name for f in instance._meta.get_fields() if is_simple_editable_field(f)
        }

    for attr, val in attrs.items():
        if attr in allowed_field_names:
            setattr(instance, attr, val)

    if commit:
        instance.save()
