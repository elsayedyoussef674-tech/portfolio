from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [("portfolio", "0003_education_extended_fields")]

    operations = [
        migrations.AddField(model_name="profile", name="full_name_ar", field=models.CharField(blank=True, max_length=150)),
        migrations.AddField(model_name="profile", name="about_intro_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="about_intro_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="academic_background_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="academic_background_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="interests_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="interests_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="career_goals_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="career_goals_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="approach_en", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="approach_ar", field=models.TextField(blank=True)),
        migrations.AddField(model_name="profile", name="location_en", field=models.CharField(blank=True, max_length=200)),
        migrations.AddField(model_name="profile", name="location_ar", field=models.CharField(blank=True, max_length=200)),
    ]
